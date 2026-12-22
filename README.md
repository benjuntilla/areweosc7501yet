<div align="center">
	<img src=".github/logo.svg" alt="" width="112">
	<h1>Are we OSC 7501 yet?</h1>
	<p>
		<i>Which terminals and programs support OSC 7501, the <a href="https://www.superlogical.com/rex/docs/build/program-status">Program Status Protocol</a>.</i>
	</p>
	<p>
		<a href="https://areweosc7501yet.com/#programs"><img alt="Programs verdict" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fareweosc7501yet.com%2Fdata.json&query=%24.verdicts.program.word&label=programs&color=c33700&style=flat-square"></a>
		<a href="https://areweosc7501yet.com/#terminals"><img alt="Terminals verdict" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fareweosc7501yet.com%2Fdata.json&query=%24.verdicts.terminal.word&label=terminals&color=c33700&style=flat-square"></a>
		<a href="LICENSE"><img alt="Code: MIT" src="https://img.shields.io/badge/code-MIT-873ac2?style=flat-square"></a>
		<a href="data/LICENSE"><img alt="Data: CC0" src="https://img.shields.io/badge/data-CC0-873ac2?style=flat-square"></a>
	</p>
	<p>
		<b>
			<a href="https://areweosc7501yet.com">Website</a>
			&nbsp;·&nbsp;
			<a href="https://areweosc7501yet.com/methodology">Methodology</a>
			&nbsp;·&nbsp;
			<a href="https://areweosc7501yet.com/contribute">Contribute</a>
			&nbsp;·&nbsp;
			<a href="https://areweosc7501yet.com/data.json">Data as JSON</a>
		</b>
	</p>
</div>

## Development

You'll need [mise](https://mise.jdx.dev), [activated](https://mise.jdx.dev/getting-started.html#activate-mise) in your shell. Run `mise install` to get the pinned tools, the dependencies, and the git hooks, then start the site with `pnpm dev`.

When you commit, the hooks format and lint your staged files. When you push, they run almost everything CI does, apart from the `cf` build. The push hook also regenerates `schema/` and `src/styles/tokens.css`. If either one changes, the push stops so you can commit the new files and push again.

jj doesn't run git hooks, so if you use it, run `pnpm lefthook run pre-push --force` before `jj git push`.

### Screenshots

The browser tests compare each page with the screenshots in `browser/screenshots`. Pages only render the same way inside Playwright's Docker image, which CI uses, so the comparison is skipped everywhere else.

If you change how a page looks, start Docker, run `pnpm screenshots`, and commit the images that changed. If you don't have Docker, push your change and let CI fail, then download the new images from that run's `screenshots` artifact.

### Editor

If you use Zed, `.zed/settings.json` already sets it up with oxfmt, oxlint, and Tombi.

## Acknowledgements

- The seed data comes from [awesome-osc7501](https://github.com/hyeebeen/awesome-osc7501) by hyeebeen.
- The layout follows [Superlogical](https://www.superlogical.com)'s [Rex docs](https://www.superlogical.com/rex/docs), and other design motifs come from superlogical.com.
- The idea comes from the "Are we X yet?" sites: [Are we Wayland yet?](https://arewewaylandyet.com), [Are we anti-cheat yet?](https://areweanticheatyet.com), [Are we fast yet?](https://arewefastyet.com), [Are we web yet?](https://www.arewewebyet.org), [Are we GUI yet?](https://areweguiyet.com), [Are we game yet?](https://arewegameyet.rs), and [Are we learning yet?](https://www.arewelearningyet.com).
