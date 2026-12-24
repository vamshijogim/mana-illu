"""Exit 0 when GitHub already refreshed the deals today (Dallas date), so a later clock time does nothing."""
import datetime as dt, json, sys
from zoneinfo import ZoneInfo
T = ZoneInfo('America/Chicago')
try: at = dt.datetime.fromisoformat(json.load(open('auto.json'))['deals']['at'].replace('Z', '+00:00'))
except Exception: sys.exit(1)
at = (at if at.tzinfo else at.replace(tzinfo=T)).astimezone(T)
done = at.date() == dt.datetime.now(T).date()
print('Last refresh', at.isoformat(timespec='minutes'), '- already done today' if done else '- due'); sys.exit(0 if done else 1)
