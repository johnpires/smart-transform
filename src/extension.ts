import * as vscode from 'vscode';
import { detect } from './detect';
import { allTransformations } from './transforms';
import { Transformation } from './transforms/types';

type DefaultAction = 'replaceInPlace' | 'openNewDocument' | 'copyToClipboard';

const LAST_USED_KEY = 'smartTransform.lastUsedId';

export function activate(context: vscode.ExtensionContext) {
  context.subscriptions.push(
    vscode.commands.registerCommand('smartTransform.run', () =>
      runTransform(context, /*forceReplaceInPlace*/ false),
    ),
    vscode.commands.registerCommand('smartTransform.replaceInPlace', () =>
      runTransform(context, /*forceReplaceInPlace*/ true),
    ),
  );
}

export function deactivate() {
  // Nothing to clean up.
}

async function runTransform(
  context: vscode.ExtensionContext,
  forceReplaceInPlace: boolean,
): Promise<void> {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    vscode.window.showInformationMessage('Smart Transform: open a file and select some text first.');
    return;
  }

  const selection = editor.selection;
  const selectedText = editor.document.getText(selection);
  if (!selectedText) {
    vscode.window.showInformationMessage(
      'Smart Transform: select some text first (or place the cursor inside a word — that also works).',
    );
    return;
  }

  const kinds = detect(selectedText);
  const config = vscode.workspace.getConfiguration('smartTransform');
  const showAll = config.get<boolean>('showAllTransformations', false);

  const candidates = showAll
    ? allTransformations
    : allTransformations.filter((t) => {
        try {
          return t.match(selectedText, kinds);
        } catch {
          return false;
        }
      });

  if (candidates.length === 0) {
    vscode.window.showInformationMessage(
      'Smart Transform: no transformation matches that selection. Set "smartTransform.showAllTransformations" to true to force the full list.',
    );
    return;
  }

  const lastUsedId = context.globalState.get<string>(LAST_USED_KEY);

  const picked = await vscode.window.showQuickPick(toQuickPickItems(candidates, kinds, lastUsedId), {
    title: `Smart Transform — detected: ${formatKinds(kinds)}`,
    placeHolder: 'Pick a transformation…',
    matchOnDescription: true,
    matchOnDetail: true,
  });

  if (!picked) {
    return;
  }

  const transformation = candidates.find((t) => t.id === picked.id);
  if (!transformation) {
    return;
  }

  let output: string;
  try {
    output = transformation.run(selectedText);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    vscode.window.showErrorMessage(`Smart Transform: ${message}`);
    return;
  }

  await context.globalState.update(LAST_USED_KEY, transformation.id);

  const defaultAction = config.get<DefaultAction>('defaultAction', 'replaceInPlace');
  const action: DefaultAction = forceReplaceInPlace
    ? 'replaceInPlace'
    : transformation.alwaysOpenInNewDocument
      ? 'openNewDocument'
      : defaultAction;

  await applyResult(editor, selection, output, action, transformation);
}

async function applyResult(
  editor: vscode.TextEditor,
  selection: vscode.Selection,
  output: string,
  action: DefaultAction,
  transformation: Transformation,
): Promise<void> {
  if (action === 'copyToClipboard') {
    await vscode.env.clipboard.writeText(output);
    vscode.window.setStatusBarMessage(
      `Smart Transform: ${transformation.label} → copied to clipboard`,
      3000,
    );
    return;
  }

  if (action === 'openNewDocument' || transformation.alwaysOpenInNewDocument) {
    const doc = await vscode.workspace.openTextDocument({
      content: output,
      language: transformation.resultLanguage ?? 'plaintext',
    });
    await vscode.window.showTextDocument(doc, { preview: false });
    return;
  }

  // replaceInPlace (default)
  await editor.edit((eb) => {
    eb.replace(selection, output);
  });
}

interface SmartQuickPickItem extends vscode.QuickPickItem {
  id: string;
}

function toQuickPickItems(
  transformations: Transformation[],
  kinds: Set<string>,
  lastUsedId: string | undefined,
): SmartQuickPickItem[] {
  // Highlight last-used at the very top if it's in the candidates.
  const last = lastUsedId ? transformations.find((t) => t.id === lastUsedId) : undefined;

  const items: SmartQuickPickItem[] = [];

  if (last) {
    items.push({
      id: last.id,
      label: `$(history) ${last.label}`,
      description: 'last used',
      detail: last.detail,
    });
    items.push({
      label: '',
      kind: vscode.QuickPickItemKind.Separator,
      id: '__sep_last',
    });
  }

  // Group by Transformation.group; put high-signal groups first.
  const groupOrder = ['JWT', 'JSON', 'Time', 'Encode/Decode', 'Color', 'Case', 'Hash', 'Other'];
  const grouped = new Map<string, Transformation[]>();
  for (const t of transformations) {
    if (t.id === last?.id) {
      continue;
    }
    const list = grouped.get(t.group) ?? [];
    list.push(t);
    grouped.set(t.group, list);
  }

  for (const group of groupOrder) {
    const list = grouped.get(group);
    if (!list || list.length === 0) {
      continue;
    }
    items.push({
      label: group,
      kind: vscode.QuickPickItemKind.Separator,
      id: `__sep_${group}`,
    });
    for (const t of list) {
      items.push({ id: t.id, label: t.label, detail: t.detail });
    }
  }

  // Anything in groups not listed in groupOrder (shouldn't normally happen).
  for (const [group, list] of grouped) {
    if (groupOrder.includes(group)) {
      continue;
    }
    items.push({
      label: group,
      kind: vscode.QuickPickItemKind.Separator,
      id: `__sep_${group}`,
    });
    for (const t of list) {
      items.push({ id: t.id, label: t.label, detail: t.detail });
    }
  }

  return items;
}

function formatKinds(kinds: Set<string>): string {
  const interesting = [...kinds].filter((k) => k !== 'string');
  if (interesting.length === 0) {
    return 'plain text';
  }
  return interesting.join(', ');
}
