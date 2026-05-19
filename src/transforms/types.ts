/**
 * Shared types for Smart Transform.
 *
 * A Transformation is a single, named operation that takes a string in and
 * returns a string out. The optional `language` hint tells the extension what
 * language to syntax-highlight if the result is opened in a new editor tab.
 *
 * Each transformation also declares a `match` predicate so the picker can
 * surface only the transformations that make sense for the current selection.
 */

export type DetectedKind =
  | 'json'
  | 'jwt'
  | 'base64'
  | 'urlEncoded'
  | 'timestamp'
  | 'uuid'
  | 'hexColor'
  | 'number'
  | 'identifier'
  | 'string';

export interface Transformation {
  /** Stable id used internally — also good for telemetry / repeating last action. */
  id: string;
  /** Label shown in the QuickPick. Short and action-oriented. */
  label: string;
  /** Short hint shown to the right of the label. */
  detail?: string;
  /** Category — used to group results visually. */
  group: 'Encode/Decode' | 'JSON' | 'JWT' | 'Case' | 'Hash' | 'Time' | 'Color' | 'Other';
  /** Should this transformation be offered for the given input? */
  match: (input: string, kinds: Set<DetectedKind>) => boolean;
  /** Run the transformation. Throw to signal failure with a useful message. */
  run: (input: string) => string;
  /**
   * If the result is best viewed as its own document (e.g. decoded JWT payload),
   * set the language for syntax highlighting. Otherwise the result replaces the
   * selection in place by default.
   */
  resultLanguage?: string;
  /** Force opening in a new tab regardless of the user's default action. */
  alwaysOpenInNewDocument?: boolean;
}
