package tree_sitter_arm64_assembly_test

import (
	"testing"

	tree_sitter "github.com/tree-sitter/go-tree-sitter"
	tree_sitter_arm64_assembly "github.com/exercism/tree-sitter-arm64-assembly/bindings/go"
)

func TestCanLoadGrammar(t *testing.T) {
	language := tree_sitter.NewLanguage(tree_sitter_arm64_assembly.Language())
	if language == nil {
		t.Errorf("Error loading ARM64 Assembly grammar")
	}
}
