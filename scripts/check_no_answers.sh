#!/usr/bin/env bash
# Answer-leak guard for the Biometry site.
# Fails (exit 1) if exercise answers could end up in the student-facing site.
# Usage: check_no_answers.sh source | <folder>
set -u
if [ "${1:-source}" = "source" ]; then TARGET="."; MODE=source; else TARGET="$1"; MODE=output; fi
fail=0

# 1. Answer files by name (the lecturer scripts are Exer*_NC.Rmd and *answers*.Rmd)
hits=$(find "$TARGET" -path ./_extensions -prune -o -type f -not -name 'check_no_answers.sh' \( -iname '*_NC.*' -o -iname '*answer*' -o -iname '*memo*' -o -iname '*solution*' \) -print 2>/dev/null | grep -v '_extensions' || true)
if [ -n "$hits" ]; then echo "GUARD: answer-like files found:"; echo "$hits"; fail=1; fi

# 2. Solution cells or answer markers in page sources / rendered pages
pat='#\| *solution: *true|class="solution"|LECTURER ONLY|Model answer'
# Module 0 is a non-assessed R tutorial: its worked solutions are intended, so module0/ is exempt from this check only.
hits=$(grep -rlE "$pat" "$TARGET" --include='*.qmd' --include='*.html' --include='*.Rmd' 2>/dev/null | grep -v '_extensions' | grep -v 'site_libs' | grep -v '/module0/' || true)
if [ -n "$hits" ]; then echo "GUARD: solution markers found in:"; echo "$hits"; fail=1; fi

# 3. Fitted exercise models (answer code fits models to chapNexerM data)
hits=$(grep -rlE "(lm|aov|glm|lmer|lme|t\.test|wilcox\.test)\([^)]*chap[0-9]+exer[0-9]" "$TARGET" --include='*.qmd' --include='*.html' --include='*.Rmd' --include='*.R' 2>/dev/null | grep -v '_extensions' | grep -v 'site_libs' || true)
if [ -n "$hits" ]; then echo "GUARD: exercise data used in a model in:"; echo "$hits"; fail=1; fi

if [ $fail -ne 0 ]; then echo "GUARD FAILED ($MODE): remove answers before building/deploying."; exit 1; fi
echo "GUARD OK ($MODE): no exercise answers found in $TARGET"
