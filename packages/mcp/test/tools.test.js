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

import {describe, it} from 'node:test';
import assert from 'node:assert';
import {generateTheme} from '../src/tools/generate-theme.js';
import {checkContrast} from '../src/tools/check-contrast.js';
import {convertColor} from '../src/tools/convert-color.js';
import {createPalette} from '../src/tools/create-palette.js';

const themeFixture = {
  colors: [
    {
      name: 'blue',
      colorKeys: ['#5CDBFF', '#0000FF'],
      ratios: [3, 4.5]
    }
  ],
  backgroundColor: {
    name: 'gray',
    colorKeys: ['#cacaca'],
    ratios: [2, 3, 4.5, 8]
  },
  lightness: 97
};

describe('generate-theme', () => {
  it('returns contrastColors with background and color entries', () => {
    const result = generateTheme(themeFixture);
    assert(Array.isArray(result));
    assert(result.length >= 1);
    assert(result[0].background);
    const withValues = result.find((r) => r.name === 'blue' && r.values);
    assert(withValues);
    assert(withValues.values.length === 2);
    assert(typeof withValues.values[0].value === 'string');
  });

  it('without asCssVariables returns the contrastColors array only', () => {
    const result = generateTheme(themeFixture);
    assert(Array.isArray(result));
    assert(!('css' in /** @type {object} */ (result)));
    const explicitFalse = generateTheme({...themeFixture, asCssVariables: false});
    assert(Array.isArray(explicitFalse));
  });

  it('with asCssVariables returns contrastColors and css for numeric ratios', () => {
    const result = generateTheme({...themeFixture, asCssVariables: true});
    assert(!Array.isArray(result));
    assert(Array.isArray(result.contrastColors));
    assert(typeof result.css === 'string');
    assert(result.css.includes('--background:'));
    assert(result.css.includes('--blue100:'));
    assert(result.css.includes('/* 3 below AA */'));
    assert(result.css.includes('/* 4.5 AA */'));
    const blue200 = result.contrastColors.find((r) => r.name === 'blue').values.find((v) => v.name === 'blue200');
    assert(result.css.includes(`--blue200: ${blue200.value};`));
  });

  it('with asCssVariables uses custom token names from named ratio objects', () => {
    const result = generateTheme({
      colors: [
        {
          name: 'blue',
          colorKeys: ['#0000FF'],
          ratios: {'blue-large': 3, 'blue-small': 4.5}
        }
      ],
      backgroundColor: {
        name: 'gray',
        colorKeys: ['#cacaca'],
        ratios: {'bg-muted': 2}
      },
      lightness: 97,
      asCssVariables: true
    });
    assert(result.css.includes('--blue-large:'));
    assert(result.css.includes('--blue-small:'));
    assert(result.css.includes('--bg-muted:'));
    assert(!result.css.includes('--blue100:'));
  });
});

describe('check-contrast', () => {
  it('returns ratio and wcag2 pass/fail for #000 on #fff', () => {
    const result = checkContrast({foreground: '#000000', background: '#ffffff', method: 'wcag2'});
    assert(typeof result.ratio === 'number');
    assert(result.ratio > 15);
    assert(result.wcag2.aa === true);
    assert(result.wcag2.aaa === true);
  });
});

describe('convert-color', () => {
  it('converts hex to RGB string', () => {
    const result = convertColor({color: '#ff0000', format: 'RGB'});
    assert(result.value.toLowerCase().includes('rgb'));
    assert(result.value.includes('255'));
  });
});

describe('create-palette', () => {
  it('returns array of color strings', () => {
    const result = createPalette({
      colorKeys: ['#ff0000', '#0000ff'],
      steps: 5
    });
    assert(Array.isArray(result.colors));
    assert(result.colors.length === 5);
    assert(result.colors.every((c) => typeof c === 'string'));
  });
});
