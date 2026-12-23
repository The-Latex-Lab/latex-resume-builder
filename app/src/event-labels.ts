// SPDX-License-Identifier: AGPL-3.0-only
// Fixed labels and cleaning for usage events. Pure functions: nothing here sends anything.

export type EventValue = string | number | boolean;
export type EventParams = Record<string, unknown>;

const MAX_STRING = 40;

export function cleanParams(params: EventParams | undefined): Record<string, EventValue> {
  const out: Record<string, EventValue> = {};
  if (!params || typeof params !== 'object') return out;
  for (const key of Object.keys(params)) {
    if (!/^[a-z_]{1,40}$/.test(key)) continue;
    const value = params[key];
    if (typeof value === 'string' ? value.length <= MAX_STRING : typeof value === 'number' ? Number.isFinite(value) : typeof value === 'boolean') {
      out[key] = value as EventValue;
    }
  }
  return out;
}

/** The type name only: messages can quote the resume. */
export function errorName(error: unknown): string {
  const name = error instanceof Error ? error.name : '';
  return /^[A-Za-z]{1,40}$/.test(name) ? name : 'other';
}

const PACKAGE_LABELS: Record<string, string> = {
  hyperref: 'package_error_hyperref', geometry: 'package_error_geometry', fontenc: 'package_error_fontenc',
  enumitem: 'package_error_enumitem', titlesec: 'package_error_titlesec', xcolor: 'package_error_xcolor',
  inputenc: 'package_error_inputenc', babel: 'package_error_babel', graphics: 'package_error_graphics',
  graphicx: 'package_error_graphics', tabularx: 'package_error_tabularx', array: 'package_error_array',
  fontawesome5: 'package_error_fontawesome', fontspec: 'package_error_fontspec', pgfkeys: 'package_error_tikz',
  tikz: 'package_error_tikz', amsmath: 'package_error_amsmath', calc: 'package_error_calc',
  keyval: 'package_error_keyval', kvsetkeys: 'package_error_keyval', multicol: 'package_error_multicol',
};

/** Maps a TeX error line to a fixed label; the line itself can quote the resume. */
export function compileErrorLabel(message: string | undefined): string {
  const text = message ?? '';
  if (/Undefined control sequence/i.test(text)) return 'undefined_control_sequence';
  if (/Environment \S* ?undefined/i.test(text)) return 'undefined_environment';
  if (/Unicode character/i.test(text)) return 'unicode_character';
  if (/Missing \$ inserted|Display math should end with \$\$/i.test(text)) return 'missing_dollar';
  if (/Missing [{}] inserted|File ended while scanning|Runaway argument|Paragraph ended before/i.test(text)) return 'missing_brace';
  if (/Too many \}|Extra \}|has an extra \}/i.test(text)) return 'extra_brace';
  if (/Misplaced alignment tab|Extra alignment tab|Misplaced \\(noalign|cr|crcr)\b/i.test(text)) return 'alignment_tab';
  if (/macro parameter character #|Illegal parameter number/i.test(text)) return 'hash_character';
  if (/You can't use/i.test(text)) return 'cant_use_here';
  if (/Double (superscript|subscript)/i.test(text)) return 'double_script';
  if (/Missing number/i.test(text)) return 'missing_number';
  if (/Illegal unit of measure/i.test(text)) return 'illegal_unit';
  if (/missing \\item/i.test(text)) return 'missing_item';
  if (/Lonely \\item/i.test(text)) return 'lonely_item';
  if (/There's no line here to end/i.test(text)) return 'no_line_to_end';
  if (/Missing \\begin\s*\{?document/i.test(text)) return 'missing_begin_document';
  if (/Emergency stop|no legal \\end found/i.test(text)) return 'emergency_stop';
  if (/Can be used only in preamble/i.test(text)) return 'preamble_only';
  if (/Option clash/i.test(text)) return 'option_clash';
  if (/Unknown option|unknown key|I do not know the key/i.test(text)) return 'unknown_option';
  if (/already defined/i.test(text)) return 'already_defined';
  if (/Undefined colou?r/i.test(text)) return 'undefined_color';
  if (/Dimension too large/i.test(text)) return 'dimension_too_large';
  if (/TeX capacity exceeded/i.test(text)) return 'capacity_exceeded';
  if (/File `[^']*' not found|not loadable|file not found/i.test(text)) return 'file_not_found';
  if (/\\begin\{[^}]*\} (on input line \d+ )?ended by \\end/i.test(text)) return 'mismatched_environment';
  if (/Missing \S+ inserted/i.test(text)) return 'missing_inserted';
  // Engine failures
  if (/Compilation timeout/i.test(text)) return 'timeout';
  if (/TeX rerun \d+ failed/i.test(text)) return 'rerun_failed';
  if (/Worker error|memory access out of bounds|RuntimeError/i.test(text)) return 'engine_crash';
  const pkg = /Package (\w+) Error/i.exec(text);
  if (pkg) return PACKAGE_LABELS[pkg[1].toLowerCase()] ?? 'package_error';
  if (/LaTeX Error/i.test(text)) return 'latex_error';
  if (/No PDF produced|exit code/i.test(text)) return 'no_error_line';
  return 'other';
}
