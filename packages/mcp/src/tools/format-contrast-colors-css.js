/*
Copyright 2024 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/

/** @param {number} contrast */
function wcag2AaVerdict(contrast) {
  return Math.abs(contrast) >= 4.5 ? 'AA' : 'below AA';
}

/**
 * Format theme.contrastColors as a :root CSS custom-properties block.
 *
 * @param {import('@adobe/leonardo-contrast-colors').Theme['contrastColors']} contrastColors
 * @returns {string}
 */
export function formatContrastColorsCss(contrastColors) {
  const lines = [];

  const backgroundEntry = contrastColors[0];
  if (backgroundEntry?.background !== undefined) {
    lines.push(`  --background: ${backgroundEntry.background};`);
  }

  for (let i = 1; i < contrastColors.length; i++) {
    const colorGroup = contrastColors[i];
    if (!colorGroup?.values) continue;
    for (const token of colorGroup.values) {
      const verdict = wcag2AaVerdict(token.contrast);
      lines.push(`  --${token.name}: ${token.value}; /* ${token.contrast} ${verdict} */`);
    }
  }

  return `:root {\n${lines.join('\n')}\n}`;
}
