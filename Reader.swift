import Vision
import PDFKit
let data = FileHandle.standardInput.readDataToEndOfFile()
let mode = CommandLine.arguments[1]
if let doc = PDFDocument(data:data), mode != "name" {
    if mode == "count" { print(doc.pageCount) }
    else if let i = Int(mode), let p = doc.page(at:i) {
        let image = p.thumbnail(of:NSSize(width:1850,height:2400),for:.mediaBox)
        guard let d = image.tiffRepresentation, let rep = NSBitmapImageRep(data:d),
              let png = rep.representation(using:.png,properties:[:]) else { exit(1) }
        FileHandle.standardOutput.write(png)
    } else { exit(1) }
} else if mode == "name" {
    let req = VNRecognizeTextRequest()
    req.recognitionLevel = .accurate
    req.usesLanguageCorrection = false
    try VNImageRequestHandler(data:data).perform([req])
    print((req.results ?? []).sorted{$0.boundingBox.minX < $1.boundingBox.minX}.compactMap{$0.topCandidates(1).first?.string}.joined(separator:" "))
} else { exit(1) }
