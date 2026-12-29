import { Schema, type SchemaBase } from "../schema.js";

export interface RecordOptions {
	partial?: boolean;
}

/**
 * Checks the values of an object's own properties whose keys match `$K`.
 * Extra keys are allowed.
 * @remarks
 * By default, every key enumerated by `$K` is required (`Record<K, T>`).
 * Pass `{ partial: true }` to allow missing keys (`Partial<Record<K, T>>`).
 * If a key is present, its value must still match `$V`.
 * @example
 * ```ts
 * const keys = union("a", "b");
 * const schema = $Record(keys, $string, { partial: true });
 * is({ a: "hi" }, schema); // true
 * is({ b: 1 }, schema); // false
 * is({ a: "hi" }, $Record(keys, $string)); // false
 * ```
 */
export function $Record<K extends PropertyKey, T>(
	$K: SchemaBase<K>,
	$V: SchemaBase<T>,
	options?: { partial?: false },
): Schema<Record<K, T>>;
export function $Record<K extends PropertyKey, T>(
	$K: SchemaBase<K>,
	$V: SchemaBase<T>,
	options?: RecordOptions,
): Schema<Partial<Record<K, T>>>;
export function $Record<K extends PropertyKey, T>(
	$K: SchemaBase<K>,
	$V: SchemaBase<T>,
	{ partial = false }: RecordOptions = {},
): Schema<Partial<Record<K, T>>> {
	const keySchema = Schema.from($K);
	const valueSchema = Schema.from($V);
	const name = `Record<${keySchema.displayName}, ${valueSchema.displayName}>`;

	return new Schema(
		(x: unknown): x is Partial<Record<K, T>> =>
			typeof x === "object" &&
			x != null &&
			(partial || Schema.every(keySchema, (key) => Object.hasOwn(x, key))) &&
			Reflect.ownKeys(x).every((key) => {
				// JavaScript stores numeric property keys as strings.
				const matches =
					Schema.is(keySchema, key) ||
					(typeof key === "string" &&
						String(Number(key)) === key &&
						Schema.is(keySchema, Number(key)));
				return !matches || Schema.is(valueSchema, Reflect.get(x, key));
			}),
		{ displayName: partial ? `Partial<${name}>` : name },
	);
}
