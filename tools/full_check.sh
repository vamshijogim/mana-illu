#!/bin/bash
# Every test of every app, four at a time, before anything is published (Vamshi 12/28: gaps were found only when he asked for a retest).
# bash tools/full_check.sh [repo ...]   without a name: everything. Needs playwright; HUB_PAGE for the hub, SYNC_GS and OPEN when there are any. About ten minutes.
# Writes the state of the five repos to $STAMP when all is well; the publishing script refuses a state that has not passed.
D="$(cd "$(dirname "$0")" && pwd)"; R="$(cd "$D/../.." && pwd)"; O="${OUT:-$(mktemp -d)}"; mkdir -p "$O"; STAMP="${STAMP:-$O/passed}"; export D R O OUT="$O"
state() { for r in mana-illu learn-hub vamfit jeevika vibha; do git -C "$R/$r" ls-files -co --exclude-standard | grep -vE '\.mp3$|^tools/|/tools/|(live|health|items|detail|hot|costco|fresh|shop|more|pace|index|status)\.json$' | sort | (cd "$R/$r" && xargs -d '\n' sha256sum 2>/dev/null) | sha256sum | cut -c1-16 | sed "s/^/$r /"; done; }
[ "$1" = state ] && { state; exit; }
{ # read whole before it starts: on 12/31 an edit during the run emptied the results and "0 tests, 0 not passed" was published
B="$(state)"
{ for z in phone laptop tablet; do for t in top dates ${HUB_PAGE:+birth fore}; do echo "$D|node check_$t.js $z"; done; done
  for t in leaks chat send search front hot steps food checkin meals casino sync money advice zero; do echo "$D|node check_$t.js"; done
  for z in phone laptop tablet small; do for t in logic table games break; do echo "$D|node check_poker.js $z $t"; done; done
  echo "$D|node check_future.js 2036 2051"; for z in phone laptop; do echo "$D|node check_help.js $z"; for i in 0 1 2 3 4 5; do echo "$D|node check_jy.js $z $i"; done; done
  [ -n "$HUB_PAGE" ] && for i in 0 1 2 3 4 5 6 7; do echo "$D|STEP=22 node check_horo45.js $i"; done
  for z in phone laptop; do for i in 0 1 2 3 4 5 6 7; do echo "$D|node check_dead.js $z $i"; done; done
  for z in phone laptop tablet small; do for t in logic learn pages tables odd bets; do [ $t = logic ] && [ $z != phone ] || echo "$D|node check_slots.js $z $t"; done; done
  [ -n "$HUB_PAGE" ] && for z in phone laptop; do echo "$D|node check_year.js $z"; echo "$D|node check_quiet.js $z"; done; [ -n "$HUB_PAGE" ] && echo "$D|node check_months.js"
  [ -n "$HUB_PAGE" ] && for z in phone laptop small; do echo "$D|node check_notes.js $z"; done
  for z in phone laptop; do echo "$D|node check_whatsnew.js $z"; [ -n "$HUB_PAGE" ] && echo "$D|node check_clips.js $z"; for a in notes vamfit vibha jeevika ${HUB_PAGE:+hub}; do echo "$D|node check_have.js $z $a"; done; [ -n "$HUB_PAGE" ] && echo "$D|node check_ideas.js $z"; done
  [ -n "$HUB_PAGE" ] && for z in phone laptop; do echo "$D|node check_bobby.js $z"; echo "$D|node check_ask.js $z"; done
  for t in food search ${HUB_PAGE:+"ask phone" "ask laptop"}; do set -- $t; echo "$D|NODE_OPTIONS='--require $D/slow_net.js' node check_$1.js $2"; done
  for z in phone laptop tablet; do echo "$D|PART=1 node check_gunateja.js $z"; echo "$D|PART=2 node check_gunateja.js $z"; done
  [ -n "$SYNC_GS" ] && for a in J V G S K F; do echo "$D|node check_sync2.js $a"; done
  for a in food poker vamfit notes vibha jeevika gunateja ${HUB_PAGE:+hub}; do for p in store files days sizes monkey; do echo "$D|STEPS=60 PART=$p node check_odd.js $a"; done; done
  L="$R/learn-hub/tools"; for a in jeevika vibha; do for z in phone laptop; do echo "$L|node check_teen.js $a $z"; echo "$L|node check_school.js $a $z"; echo "$L|node check_back.js $a $z"; echo "$L|node check_new.js $a $z"; done; echo "$L|node check_path.js $a phone"; done
  for a in jeevika vibha notes vamfit food poker gunateja; do echo "$D|node check_jump.js $a"; done
  for a in food poker vamfit notes gunateja jeevika vibha ${HUB_PAGE:+hub}; do echo "$D|node check_features.js $a"; done
  echo "$L|python3 check_school_text.py"; echo "$L|python3 voice_lines.py --check"; echo "$L|node check_films.js"; echo "$L|python3 sellprices.py --test"; echo "$L|python3 fliers.py --test"; echo "$L|python3 bobby.py --test"; } > "$O/list"
run() { d="${1%%|*}"; c="${1#*|}"; n=$(echo "$c" | tr -c 'a-zA-Z0-9\n' _); cd "$d" && s=$SECONDS; timeout 200 sh -c "$c" > "$O/$n.txt" 2>&1; x=$?; if [ $x != 0 ]; then timeout 200 sh -c "$c" > "$O/$n.txt" 2>&1; x=$?; fi; echo "$x|$c"; }
export -f run; xargs -a "$O/list" -d '\n' -P "${JOBS:-4}" -I{} bash -c 'run "$1"' _ {} > "$O/result"
N=$(grep -c . "$O/result"); W=$(grep -c . "$O/list"); F=$(grep -vc '^0|' "$O/result"); if [ "$N" != "$W" ] || [ "$W" -lt 150 ]; then echo "INCOMPLETE: $N of $W tests have a result"; exit 1; fi; echo "$N tests, $F not passed"
grep -v '^0|' "$O/result" | while IFS='|' read -r x c; do echo "--- $c (exit $x)"; grep -hE 'FAIL|FAULT|script error|Error:' "$O/$(echo "$c" | tr -c 'a-zA-Z0-9\n' _).txt" | head -4 | cut -c1-260; done
[ "$F" = 0 ] && [ "$B" = "$(state)" ] && echo "$B" > "$STAMP"; [ "$F" = 0 ]; exit $?
}
