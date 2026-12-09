import pkg from './package.json' with { type: 'json' };
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'tsdown';
import type { Format, UserConfig } from 'tsdown';

// --- Helper methods ---

const toCamelCase = (value: string) => {
  return value.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase());
};

const getEntryAlias = (baseName: string, format: Format, minify: boolean) => {
  const formatSuffix = format === 'umd' ? null : format;
  const minSuffix = minify ? 'min' : null;

  return [baseName, formatSuffix, minSuffix].filter(Boolean).join('.');
};

// --- Constants ---

const NAME = pkg.name;
const VERSION = pkg.version;
const LIBRARY_NAME = toCamelCase(NAME);
const CURRENT_YEAR = new Date().getFullYear();

const BASE_PATH = path.dirname(fileURLToPath(import.meta.url));
const DIST_PATH = path.resolve(BASE_PATH, 'dist');
const INPUT_PATH = path.resolve(BASE_PATH, pkg.index);

const PLATFORM = 'browser';
const TARGET = 'es2018';
const FORMATS: Format[] = ['cjs', 'esm', 'umd'];

const BANNER_TEXT = `/*! ${LIBRARY_NAME} v${VERSION} | Copyright (c) 2016-${CURRENT_YEAR} Jacob Müller */`;

// --- Config ---

const createConfig = (
  format: Format,
  minify: boolean = false,
  clean: boolean = false
): UserConfig => {
  const alias = getEntryAlias(NAME, format, minify);
  const validatePackage = format === 'esm' && !minify;

  return {
    // Use object entry to control output filename within `output.dir`.
    entry: { [alias]: INPUT_PATH },
    outDir: DIST_PATH,
    platform: PLATFORM,
    // Keep browser resolution for CommonJS as well.
    inputOptions: { platform: PLATFORM },
    target: TARGET,
    format,
    minify,
    sourcemap: true,
    // Keep API documentation in declarations and sources, without repeating it in JS bundles.
    outputOptions: { comments: { jsdoc: false } },
    clean,
    // Use isolated declaration generation without the deprecated TypeScript 7.0 backend.
    dts: minify ? false : { generator: 'oxc', sourcemap: true },
    // Validate the packed package once, after all formats have finished building.
    publint: validatePackage,
    attw: validatePackage ? { profile: 'strict', level: 'error' } : false,
    // Required for UMD to expose the global variable.
    globalName: format === 'umd' ? LIBRARY_NAME : undefined,
    banner: { js: BANNER_TEXT }
  };
};

export default defineConfig([
  // Non-minified bundles (clean dist on first run).
  ...FORMATS.map((format, index) => createConfig(format, false, index === 0)),

  // Minified bundles.
  ...FORMATS.map((format) => createConfig(format, true))
]);
