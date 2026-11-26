import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { definirLargura } from './largura';

beforeEach(() => definirLargura(375));
afterEach(cleanup);
