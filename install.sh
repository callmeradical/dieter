#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILLS_DIR="$SCRIPT_DIR/skills"

DRY_RUN=0
UNINSTALL=0
FORCE=0
CREATE_ALL=0
EXPLICIT_TARGETS=""

usage() {
  cat <<'EOF'
Usage: ./install.sh [options]

Symlinks the unified Dieter skill (skills/dieter) into local agent harness skill
directories (~/.agents/skills, ~/.gemini/config/skills, ~/.claude/skills) and
cleans up any retired dieter-* sub-skill symlinks pointing into this repo.

Options:
  --targets <dirs>   Comma-separated list of target skill directories
  --create           Create default target directories even if harness root is absent
  --dry-run          Show planned actions without modifying the filesystem
  --uninstall        Remove symlinks pointing into this Dieter repository
  --force            Replace existing non-symlink directories at destination
  -h, --help         Show this help message
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --targets)
      [[ $# -ge 2 ]] || { echo "Error: --targets requires an argument" >&2; exit 1; }
      EXPLICIT_TARGETS="$2"
      shift 2
      ;;
    --create)
      CREATE_ALL=1
      shift
      ;;
    --dry-run)
      DRY_RUN=1
      shift
      ;;
    --uninstall)
      UNINSTALL=1
      shift
      ;;
    --force)
      FORCE=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Error: Unknown option '$1'" >&2
      usage >&2
      exit 1
      ;;
  esac
done

declare -a TARGETS=()
if [[ -n "$EXPLICIT_TARGETS" ]]; then
  IFS=',' read -r -a TARGETS <<< "$EXPLICIT_TARGETS"
else
  DEFAULT_TARGETS=(
    "$HOME/.agents/skills"
    "$HOME/.gemini/config/skills"
    "$HOME/.claude/skills"
  )
  for t in "${DEFAULT_TARGETS[@]}"; do
    parent="$(dirname "$t")"
    if [[ "$CREATE_ALL" -eq 1 || -d "$parent" || -d "$t" ]]; then
      TARGETS+=("$t")
    fi
  done
fi

if [[ ${#TARGETS[@]} -eq 0 ]]; then
  echo "No target harness directories found. Re-run with --create or --targets <dirs>." >&2
  exit 1
fi

declare -a SKILLS=()
for dir in "$SKILLS_DIR"/*; do
  if [[ -d "$dir" && -f "$dir/SKILL.md" ]]; then
    SKILLS+=("$(basename "$dir")")
  fi
done

if [[ ${#SKILLS[@]} -eq 0 ]]; then
  echo "Error: No skills found in $SKILLS_DIR" >&2
  exit 1
fi

ERRORS=0
RETIRED_SKILLS=(
  "dieter-audit"
  "dieter-interact"
  "dieter-layout"
  "dieter-motion"
  "dieter-stress"
  "dieter-tokens"
)

cleanup_retired() {
  local dir="$1"
  [[ -d "$dir" ]] || return 0
  for old in "${RETIRED_SKILLS[@]}"; do
    local dest="$dir/$old"
    if [[ -L "$dest" ]]; then
      local link_target
      link_target="$(readlink "$dest")"
      if [[ "$link_target" == "$SKILLS_DIR/$old" ]]; then
        if [[ "$DRY_RUN" -eq 1 ]]; then
          echo "[dry-run] unlink retired $dest"
        else
          rm "$dest"
          echo "[removed retired] $dest"
        fi
      fi
    fi
  done
}

for target in "${TARGETS[@]}"; do
  # Expand leading ~ if user passed literal ~ in --targets
  target="${target/#\~/$HOME}"

  if [[ "$UNINSTALL" -eq 1 ]]; then
    if [[ ! -d "$target" ]]; then
      echo "[skip] $target (missing)"
      continue
    fi
    cleanup_retired "$target"
    for skill in "${SKILLS[@]}"; do
      dest="$target/$skill"
      src="$SKILLS_DIR/$skill"
      if [[ -L "$dest" ]]; then
        link_target="$(readlink "$dest")"
        if [[ "$link_target" == "$src" ]]; then
          if [[ "$DRY_RUN" -eq 1 ]]; then
            echo "[dry-run] unlink $dest"
          else
            rm "$dest"
            echo "[removed] $dest"
          fi
        else
          echo "[skip] $dest -> $link_target (not managed by this repo)"
        fi
      fi
    done
    continue
  fi

  if [[ ! -d "$target" ]]; then
    if [[ "$DRY_RUN" -eq 1 ]]; then
      echo "[dry-run] mkdir -p $target"
    else
      mkdir -p "$target"
    fi
  fi

  cleanup_retired "$target"

  for skill in "${SKILLS[@]}"; do
    src="$SKILLS_DIR/$skill"
    dest="$target/$skill"

    if [[ -L "$dest" ]]; then
      existing="$(readlink "$dest")"
      if [[ "$existing" == "$src" ]]; then
        echo "[ok] $dest -> $src"
        continue
      fi
      if [[ "$DRY_RUN" -eq 1 ]]; then
        echo "[dry-run] relink $dest -> $src (was $existing)"
      else
        ln -sfn "$src" "$dest"
        echo "[updated] $dest -> $src"
      fi
    elif [[ -e "$dest" ]]; then
      if [[ "$FORCE" -eq 1 ]]; then
        if [[ "$DRY_RUN" -eq 1 ]]; then
          echo "[dry-run] replace $dest -> $src"
        else
          rm -rf "$dest"
          ln -s "$src" "$dest"
          echo "[replaced] $dest -> $src"
        fi
      else
        echo "[error] $dest exists and is not a symlink (use --force to replace)" >&2
        ERRORS=$((ERRORS + 1))
      fi
    else
      if [[ "$DRY_RUN" -eq 1 ]]; then
        echo "[dry-run] link $dest -> $src"
      else
        ln -s "$src" "$dest"
        echo "[linked] $dest -> $src"
      fi
    fi
  done
done

if [[ "$ERRORS" -gt 0 ]]; then
  echo "Completed with $ERRORS error(s)." >&2
  exit 1
fi
