// Setzt nummerierte JPEG-Bilder zu einem H.264-Video zusammen: film <ordner> <ziel.mp4> <bilder/s> <bit/s>
import AVFoundation
import ImageIO
import Foundation

let a = CommandLine.arguments
let ordner = a[1], ziel = URL(fileURLWithPath: a[2]), fps = Int32(a[3])!, rate = Int(a[4])!
let namen = try FileManager.default.contentsOfDirectory(atPath: ordner).filter { $0.hasSuffix(".jpg") }.sorted()
func bild(_ n: String) -> CGImage {
  let q = CGImageSourceCreateWithURL(URL(fileURLWithPath: ordner + "/" + n) as CFURL, nil)!
  return CGImageSourceCreateImageAtIndex(q, 0, nil)!
}
let erstes = bild(namen[0]), b = erstes.width / 2 * 2, h = erstes.height / 2 * 2
try? FileManager.default.removeItem(at: ziel)
let w = try AVAssetWriter(outputURL: ziel, fileType: .mp4)
w.shouldOptimizeForNetworkUse = true
let ein = AVAssetWriterInput(mediaType: .video, outputSettings: [
  AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: b, AVVideoHeightKey: h,
  AVVideoColorPropertiesKey: [AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2, AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2, AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2],
  AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: rate, AVVideoMaxKeyFrameIntervalKey: Int(fps) * 4, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel],
])
let ad = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: ein, sourcePixelBufferAttributes: [
  kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA, kCVPixelBufferWidthKey as String: b, kCVPixelBufferHeightKey as String: h])
w.add(ein); w.startWriting(); w.startSession(atSourceTime: .zero)
for (i, n) in namen.enumerated() {
  autoreleasepool {
    while !ein.isReadyForMoreMediaData { usleep(4000) }
    var p: CVPixelBuffer?
    CVPixelBufferPoolCreatePixelBuffer(nil, ad.pixelBufferPool!, &p)
    CVPixelBufferLockBaseAddress(p!, [])
    let c = CGContext(data: CVPixelBufferGetBaseAddress(p!), width: b, height: h, bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(p!),
      space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!
    c.draw(bild(n), in: CGRect(x: 0, y: 0, width: b, height: h))
    CVPixelBufferUnlockBaseAddress(p!, [])
    ad.append(p!, withPresentationTime: CMTime(value: CMTimeValue(i), timescale: fps))
  }
}
ein.markAsFinished()
let s = DispatchSemaphore(value: 0)
w.finishWriting { s.signal() }
s.wait()
print(w.status == .completed ? "fertig \(namen.count) Bilder \(b)x\(h)" : "FEHLER \(String(describing: w.error))")
