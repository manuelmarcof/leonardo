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
import {formatContrastColorsCss} from '../src/tools/format-contrast-colors-css.js';

describe('formatContrastColorsCss', () => {
  it('emits :root with background and WCAG comment per token', () => {
    const css = formatContrastColorsCss([
      {background: '#ffffff'},
      {
        name: 'blue',
        values: [
          {name: 'blue100', contrast: 3, value: '#3366ff'},
          {name: 'blue200', contrast: 4.5, value: '#0033cc'}
        ]
      }
    ]);

    assert(css.startsWith(':root {'));
    assert(css.endsWith('}'));
    assert(css.includes('  --background: #ffffff;'));
    assert(css.includes('  --blue100: #3366ff; /* 3 below AA */'));
    assert(css.includes('  --blue200: #0033cc; /* 4.5 AA */'));
  });

  it('treats negative contrast magnitude for AA verdict', () => {
    const css = formatContrastColorsCss([
      {background: '#000000'},
      {
        name: 'gray',
        values: [{name: 'on-dark', contrast: -4.5, value: '#cccccc'}]
      }
    ]);
    assert(css.includes('/* -4.5 AA */'));
  });
});
