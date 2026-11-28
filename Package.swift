// swift-tools-version:5.3

import Foundation
import PackageDescription

var sources = ["src/parser.c"]
if FileManager.default.fileExists(atPath: "src/scanner.c") {
    sources.append("src/scanner.c")
}

let package = Package(
    name: "TreeSitterArm64Assembly",
    products: [
        .library(name: "TreeSitterArm64Assembly", targets: ["TreeSitterArm64Assembly"]),
    ],
    dependencies: [
        .package(name: "SwiftTreeSitter", url: "https://github.com/tree-sitter/swift-tree-sitter", from: "0.9.0"),
    ],
    targets: [
        .target(
            name: "TreeSitterArm64Assembly",
            dependencies: [],
            path: ".",
            sources: sources,
            resources: [
                .copy("queries")
            ],
            publicHeadersPath: "bindings/swift",
            cSettings: [.headerSearchPath("src")]
        ),
        .testTarget(
            name: "TreeSitterArm64AssemblyTests",
            dependencies: [
                "SwiftTreeSitter",
                "TreeSitterArm64Assembly",
            ],
            path: "bindings/swift/TreeSitterArm64AssemblyTests"
        )
    ],
    cLanguageStandard: .c11
)
