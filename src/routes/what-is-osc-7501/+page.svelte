<script lang="ts">
	import CodeCard from '#lib/components/CodeCard.svelte';
	import Head from '#lib/components/Head.svelte';
	import StateGlyph from '#lib/components/StateGlyph.svelte';
	import StateWord from '#lib/components/StateWord.svelte';
	import { whatIsSections } from '#lib/toc.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const [states, use, add, others] = whatIsSections;
	const meanings = [
		['idle', 'Waiting for your next instruction'],
		['working', 'Running, with a percentage if the program knows it'],
		['blocked', 'Stuck until you approve something, answer a question, or log in'],
		['done', 'Finished, and you haven’t seen the result yet'],
		['error', 'Failed and stopped']
	] as const;
	const spec = 'https://www.superlogical.com/rex/docs/build/program-status';
</script>

<Head
	title="What is OSC 7501?"
	description="OSC 7501 lets a program tell your terminal whether it’s working, waiting on you, done, or failed. How it works, how to use it, and how to add it to your program."
/>

<article class="page">
	<div class="page-head">
		<h1 class="type-h1">What is OSC 7501?</h1>
		<p>
			OSC 7501, the Program Status Protocol, is an escape sequence that a program sends to tell your
			terminal what it’s doing. Your terminal can then show which tab is still working, which one is
			waiting on you, and which one is done.
		</p>
		<p>
			Mitchell Hashimoto <a href="https://mitchellh.com/writing/program-status-osc7501">
				announced it
			</a>
			in October 2026. <a href={spec}>The spec</a> is now at revision {data.spec.number}.
		</p>
	</div>

	<section aria-labelledby={states.id}>
		<h2 class="type-h2" id={states.id}>{states.label}</h2>
		<p>
			Every report from a program has one of five states. This site uses the same words for
			something else, <a href="/methodology">how far along a project’s support is</a>.
		</p>
		<table class="type-small">
			<thead>
				<tr><th scope="col">State</th><th scope="col">Meaning</th></tr>
			</thead>
			<tbody>
				{#each meanings as [state, meaning] (state)}
					<tr>
						<th scope="row"><span class="state"><StateGlyph {state} />{state}</span></th>
						<td>{meaning}</td>
					</tr>
				{/each}
			</tbody>
		</table>
		<p>
			A report can also have a short message, such as “Password required to install updates”. The
			terminal decides how to show it all, for example with an icon on the tab or a notification.
		</p>
	</section>

	<section aria-labelledby={use.id}>
		<h2 class="type-h2" id={use.id}>{use.label}</h2>
		<p>
			Your terminal and the program both need to support OSC 7501. Check
			<a href="/#terminals">which terminals</a> and <a href="/#programs">which programs</a> do, or
			<a href="/test">test your terminal</a>. A few programs have it off by default, and their notes
			say how to turn it on.
		</p>
		<p>
			If you use <a href="/#multiplexers">a multiplexer</a> such as tmux or zellij, it needs support too,
			because the reports go through it.
		</p>
	</section>

	<section aria-labelledby={add.id}>
		<h2 class="type-h2" id={add.id}>{add.label}</h2>
		<p>
			Print the sequence with a state and, if you want, a message in base64. This shell script is
			based on <a href="{spec}#a-shell-function">the spec’s example</a>.
		</p>
		<CodeCard label="sh, bash, or zsh" code={data.snippet} html={data.html} />
		<p>
			Report <StateWord state="done" /> or <StateWord state="error" /> right before your program exits,
			and <StateWord state="idle" /> if the user cancels it. Each report replaces the last one, so repeat
			anything that you want to keep. Terminals without support should ignore the reports.
		</p>
		<p><a href="/#libraries">Some libraries</a> can send the reports for you.</p>
	</section>

	<section aria-labelledby={others.id}>
		<h2 class="type-h2" id={others.id}>{others.label}</h2>
		<p>
			Older sequences each cover part of this. <a href="{spec}#relationship-to-other-sequences">
				The spec
			</a> compares them in more detail.
		</p>
		<table class="type-small">
			<thead>
				<tr><th scope="col">Sequence</th><th scope="col">What it can’t do</th></tr>
			</thead>
			<tbody>
				<tr>
					<th scope="row">OSC 9;4, progress</th>
					<td>Say that a program is waiting on you, or why</td>
				</tr>
				<tr>
					<th scope="row">OSC 9, 99, and 777, notifications</th>
					<td>Say what’s true now, because each one is a single event</td>
				</tr>
				<tr>
					<th scope="row">OSC 133, shell integration</th>
					<td>Say what a command is doing between its start and its end</td>
				</tr>
				<tr>
					<th scope="row">OSC 0 and 2, window title</th>
					<td>Give a state that tools can read without guessing</td>
				</tr>
			</tbody>
		</table>
	</section>
</article>

<style>
	.state {
		display: flex;
		gap: var(--table-cell-gap);
		align-items: center;
	}
</style>
