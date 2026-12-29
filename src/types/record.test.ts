import { is, type Type, union, $, $Record, $string } from "../index.js";

test("$Record", () => {
	const inst = {
		a: "hi",
		b: "hey",
		c: "hello",
		d: "howdy",
		e: "hola",
	};

	const schema = $Record($string, $string);

	expect(is({}, schema)).toBe(true);
	expect(is(inst, schema)).toBe(true);
	expect(is({ ...inst, f: false }, schema)).toBe(false);

	const specific = $Record(union("a", "b", "c"), $string);

	expect(is({ a: "a", b: "b", c: "c" }, specific)).toBe(true);
	expect(is(inst, specific)).toBe(true);
	expect(is({}, specific)).toBe(false);
});

test("$Record with partial keys", () => {
	const keys = union("a", "b");
	const partial = $Record(keys, $string, { partial: true });
	const required = $.Record(keys, $string, { partial: false });

	expect(is({}, partial)).toBe(true);
	expect(is({ a: "hi" }, partial)).toBe(true);
	expect(is({ a: "hi", b: "hey", other: false }, partial)).toBe(true);
	expect(is({ a: false }, partial)).toBe(false);
	expect(is({ b: undefined }, partial)).toBe(false);
	expect(is(null, partial)).toBe(false);
	expect(is({ a: "hi" }, required)).toBe(false);
	expect(partial.displayName).toBe(`Partial<${required.displayName}>`);

	type Both = Record<"a" | "b", string>;
	expectTypeOf<Type<typeof partial>>().toEqualTypeOf<Partial<Both>>();
	expectTypeOf<Type<typeof required>>().toEqualTypeOf<Both>();

	function _(x: unknown, partial: boolean) {
		if (is(x, $Record(keys, $string, { partial }))) {
			expectTypeOf(x).toEqualTypeOf<Partial<Both>>();
		}
		if (is(x, $Record(keys, $string))) {
			expectTypeOf(x).toEqualTypeOf<Both>();
		}
	}
});

test("partial $Record checks numeric and symbol keys when present", () => {
	const key = Symbol("key");
	const schema = $Record(union(1, key), $string, { partial: true });

	expect(is({ 1: "hi" }, schema)).toBe(true);
	expect(is({ [key]: "hey" }, schema)).toBe(true);
	expect(is({ 1: false }, schema)).toBe(false);
	expect(is({ [key]: false }, schema)).toBe(false);
});
