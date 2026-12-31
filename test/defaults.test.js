import {gather, maybeNum, resolv} from '../lib/defaults.js';
import {parse} from '../lib/index.js';
import test from 'node:test';

const origEnv = {...process.env};

test.afterEach(() => {
  process.env = origEnv;
});

test('maybeNum', t => {
  t.assert.ok(maybeNum(null));
  t.assert.ok(maybeNum(undefined));
  t.assert.equal(maybeNum('12'), 12);
  t.assert.equal(maybeNum('zz'), 'zz');
});

test('gather', t => {
  t.assert.deepEqual(gather([null]), {});
  t.assert.deepEqual(gather([{}]), {});
  t.assert.deepEqual(gather([{
    '': true,
  }]), {});
  t.assert.deepEqual(gather([{
    foo: null,
  }]), {});
});

test('LOCALDOMAIN', t => {
  process.env.LOCALDOMAIN = '';
  t.assert.deepEqual(resolv({}), {
    nameserver: ['127.0.0.1', '::1'],
    options: {
      ndots: 1,
    },
    port: {
      '': 53,
      '127.0.0.1': 53,
      '::1': 53,
    },
    search: [],
  });
  process.env.LOCALDOMAIN = 'baz bag';
  t.assert.deepEqual(resolv({
    search: ['boo'],
  }), {
    nameserver: ['127.0.0.1', '::1'],
    options: {
      ndots: 1,
    },
    port: {
      '': 53,
      '127.0.0.1': 53,
      '::1': 53,
    },
    search: ['baz.', 'bag.'],
  });
});

test('RES_OPTIONS', t => {
  process.env.RES_OPTIONS = 'ndots:3 debug foo:no';
  t.assert.partialDeepStrictEqual(resolv({}), {
    options: {
      ndots: 3,
      debug: true,
      foo: 'no',
    },
  });
});

test('normalize every dash in file and RES_OPTIONS names', t => {
  process.env.RES_OPTIONS = 'no-aaaa custom-option:env-value';
  const {options} = parse('options single-request-reopen custom-option:file');
  t.assert.deepEqual(options, {
    ndots: 1,
    single_request_reopen: true,
    no_aaaa: true,
    custom_option: 'env-value',
  });
});
