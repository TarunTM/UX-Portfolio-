// Cut the main subject out of an image with macOS's built-in subject lifting
// (Vision), and write it as a PNG with transparency, cropped to the subject.
//
//   swift scripts/cutout-subject.swift <input image> <output.png> [x y]
//
// x y (0–1, from the top-left) pick which subject to keep when there are
// several (for example a watermark in a corner); default is the centre.
import AppKit
import CoreImage
import Vision

let args = CommandLine.arguments
guard args.count >= 3 else {
  FileHandle.standardError.write("usage: cutout-subject.swift <in> <out.png> [x y]\n".data(using: .utf8)!)
  exit(2)
}
let inURL = URL(fileURLWithPath: args[1])
let outURL = URL(fileURLWithPath: args[2])
let px = args.count >= 5 ? Double(args[3])! : 0.5
let py = args.count >= 5 ? Double(args[4])! : 0.5

guard let input = CIImage(contentsOf: inURL) else { fatalError("can't read \(inURL.path)") }
let handler = VNImageRequestHandler(ciImage: input)
let request = VNGenerateForegroundInstanceMaskRequest()
try handler.perform([request])
guard let result = request.results?.first else { fatalError("no subject found") }

// Pick the instance under (px, py) from the label map; fall back to all of them.
let labels = result.instanceMask
CVPixelBufferLockBaseAddress(labels, .readOnly)
let w = CVPixelBufferGetWidth(labels), h = CVPixelBufferGetHeight(labels)
let row = CVPixelBufferGetBytesPerRow(labels)
let base = CVPixelBufferGetBaseAddress(labels)!.assumingMemoryBound(to: UInt8.self)
let label = Int(base[Int(py * Double(h - 1)) * row + Int(px * Double(w - 1))])
CVPixelBufferUnlockBaseAddress(labels, .readOnly)
let instances: IndexSet = label > 0 ? IndexSet(integer: label) : result.allInstances
print("instances found: \(result.allInstances.count), keeping: \(Array(instances))")

let buffer = try result.generateMaskedImage(
  ofInstances: instances, from: handler, croppedToInstancesExtent: true)
let out = CIImage(cvPixelBuffer: buffer)
let ctx = CIContext()
try ctx.writePNGRepresentation(
  of: out, to: outURL, format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
print("wrote \(outURL.path) \(Int(out.extent.width))x\(Int(out.extent.height))")
