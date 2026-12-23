import { highlight } from '#lib/server/highlight.ts';
import { Effect } from 'effect';

const snippet = String.raw`status() {
  msg=$(printf %s "$2" | base64 | tr -d '\n')
  printf '\033]7501;state=%s:msg=%s\033\\' "$1" "$msg"
}

status working 'Syncing photos'
if rsync -a ~/Photos backup:/photos; then
  status done 'Photos synced'
else
  status error 'rsync failed'
fi`;

export const load = () =>
	Effect.runPromise(
		highlight(snippet, 'shellscript').pipe(Effect.map((html) => ({ snippet, html })))
	);
