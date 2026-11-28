import XCTest
import SwiftTreeSitter
import TreeSitterArm64Assembly

final class TreeSitterArm64AssemblyTests: XCTestCase {
    func testCanLoadGrammar() throws {
        let parser = Parser()
        let language = Language(language: tree_sitter_arm64_assembly())
        XCTAssertNoThrow(try parser.setLanguage(language),
                         "Error loading ARM64 Assembly grammar")
    }
}
