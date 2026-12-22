import type components from '../../../../tokens/components.tokens.json';

// Joins nested token groups the way tokens.css does: meter.ghost-opacity is meter-ghost-opacity.
type Names<Group> = {
	[Key in keyof Group & string]: Group[Key] extends { $value: unknown }
		? Key
		: `${Key}-${Names<Group[Key]>}`;
}[keyof Group & string];

export type Token = Names<typeof components>;

/** A reference to a component token, which satori resolves from tokens.css. */
export const token = (name: Token) => `var(--${name})`;

/** A color token at the opacity of an opacity token. */
export const fade = (color: Token, opacity: Token) =>
	`color-mix(in srgb, ${token(color)} calc(${token(opacity)} * 1%), transparent)`;
