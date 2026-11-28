/// <reference types="jest" />

import {UUID} from './uuid.js';
import {UUIDError} from './uuiderror.js';

describe('isValidUUID function', () => {
  it('should return true if it is an uuid', () => {
    const uuid = new UUID('23f088bd-a273-47d2-879d-fac70102eb0b');
    const result = UUID.isValidUUID(uuid.toString());
    expect(result).toEqual(true);
  });
});

describe('isValidUUID function', () => {
  it('should return false if it is not an uuid', () => {
    const uuid = '23f088bd-a273-47d2-879d-fac70102eb0';
    const result = UUID.isValidUUID(uuid);
    expect(result).toEqual(false);
  });
});

describe('getDashFreeUUID function', () => {
  it('should return a dash free uuid', () => {
    const uuid = new UUID('23f088bd-a273-47d2-879d-fac70102eb0b');
    const result = uuid.getDashFreeUUID();
    expect(result).toEqual('23f088bda27347d2879dfac70102eb0b');
  });
});

describe('isValidDashFreeUUID function', () => {
  it('should return true if it is a dash free uuid', () => {
    const uuid = new UUID('23f088bd-a273-47d2-879d-fac70102eb0b');
    const dashFreeUuid = uuid.getDashFreeUUID();
    const result = UUID.isValidDashFreeUUID(dashFreeUuid);
    expect(result).toEqual(true);
  });
});

describe('isValidDashFreeUUID function', () => {
  it('should return false if it is not a dash free uuid', () => {
    const uuid = new UUID('23f088bd-a273-47d2-879d-fac70102eb0b');
    const result = UUID.isValidDashFreeUUID(uuid.toString());
    expect(result).toEqual(false);
  });
});

describe('getDashContainedUUID function', () => {
  it('should return a dash containing uuid', () => {
    const dashFreeUuid = '23f088bda27347d2879dfac70102eb0b';
    const result = UUID.getDashContainedUUID(dashFreeUuid);
    expect(result.toString()).toEqual('23f088bd-a273-47d2-879d-fac70102eb0b');
  });

  it('should throw an error', () => {
    const uuid = new UUID('23f088bd-a273-47d2-879d-fac70102eb0b');
    expect(() => UUID.getDashContainedUUID(uuid.toString())).toThrow(
      new UUIDError('Got a non valid dash free UUID: ' + uuid),
    );
  });
});

describe('toString function', () => {
  it('should return a uuid string', () => {
    const uuid = new UUID('23f088bd-a273-47d2-879d-fac70102eb0b');
    const result = uuid.toString();
    expect(result).toEqual('23f088bd-a273-47d2-879d-fac70102eb0b');
  });
});

describe('toJSON function', () => {
  it('should serialize a uuid as a string', () => {
    const uuid = new UUID('23f088bd-a273-47d2-879d-fac70102eb0b');
    const result = JSON.stringify(uuid);
    expect(result).toEqual('"23f088bd-a273-47d2-879d-fac70102eb0b"');
  });
});

describe('equals function', () => {
  it('should return true if two uuid values are the same', () => {
    const uuid = new UUID('23f088bd-a273-47d2-879d-fac70102eb0b');
    const result = uuid.equals('23f088bd-a273-47d2-879d-fac70102eb0b');
    expect(result).toEqual(true);
  });

  it('should return false if two uuid values are not the same', () => {
    const uuid = new UUID('23f088bd-a273-47d2-879d-fac70102eb0b');
    const result = uuid.equals('23f088bd-a273-47d2-879d-fac70102eb0c');
    expect(result).toEqual(false);
  });

  it('should return true if two uuid values are the same', () => {
    const uuid = new UUID('23f088bd-a273-47d2-879d-fac70102eb0b');
    const result = uuid.equals(
      new UUID('23f088bd-a273-47d2-879d-fac70102eb0b'),
    );
    expect(result).toEqual(true);
  });

  it('should return false if two uuid values are not the same', () => {
    const uuid = new UUID('23f088bd-a273-47d2-879d-fac70102eb0b');
    const result = uuid.equals(
      new UUID('23f088bd-a273-47d2-879d-fac70102eb0c'),
    );
    expect(result).toEqual(false);
  });

  it('should return false if parameter is not of type string or instanceof UUID', () => {
    const uuid = new UUID('23f088bd-a273-47d2-879d-fac70102eb0b');
    const result = uuid.equals(null);
    expect(result).toEqual(false);
  });
});

describe('test throw uuid parse error', () => {
  it('should throw an error, if given uuid string is not valid', () => {
    const uuid = '3f088bd-a273-47d2-879d-fac70102eb0b';
    expect(() => new UUID(uuid)).toThrow(
      new UUIDError('Can not parse string as UUID: ' + uuid),
    );
  });
});

/**
 * Replaces a global for the duration of the callback and restores the original
 * property descriptor afterwards, so later tests never inherit a mocked global.
 */
const withGlobal = (
  name: 'crypto' | 'performance',
  value: unknown,
  run: () => void,
) => {
  const original = Object.getOwnPropertyDescriptor(globalThis, name);
  Object.defineProperty(globalThis, name, {value, configurable: true});
  try {
    run();
  } finally {
    if (original) {
      Object.defineProperty(globalThis, name, original);
    }
  }
};

describe('createUUID should be return a valid uuid string', () => {
  it('should use crypto.randomUUID if available', () => {
    const randomUUID = jest.spyOn(globalThis.crypto, 'randomUUID');

    randomUUID.mockReturnValue('23f088bd-a273-47d2-879d-fac70102eb0b');

    expect(UUID.createUUID()).toEqual('23f088bd-a273-47d2-879d-fac70102eb0b');
    expect(randomUUID).toHaveBeenCalledTimes(1);

    randomUUID.mockRestore();
  });

  it('should use crypto.getRandomValues if crypto.randomUUID is unavailable', () => {
    const originalRandomUUID = globalThis.crypto.randomUUID;
    Object.defineProperty(globalThis.crypto, 'randomUUID', {
      value: undefined,
      configurable: true,
    });
    const getRandomValues = jest
      .spyOn(globalThis.crypto, 'getRandomValues')
      .mockImplementation(array => {
        const bytes = array as Uint8Array;
        bytes.set([
          0x00, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08, 0x09, 0x0a,
          0x0b, 0x0c, 0x0d, 0x0e, 0x0f,
        ]);
        return array;
      });

    expect(UUID.createUUID()).toEqual('00010203-0405-4607-8809-0a0b0c0d0e0f');
    expect(getRandomValues).toHaveBeenCalledTimes(1);

    getRandomValues.mockRestore();
    Object.defineProperty(globalThis.crypto, 'randomUUID', {
      value: originalRandomUUID,
      configurable: true,
    });
  });

  it('should use Math.random if crypto UUID APIs are unavailable', () => {
    const originalRandomUUID = globalThis.crypto.randomUUID;
    const originalGetRandomValues = globalThis.crypto.getRandomValues;
    Object.defineProperty(globalThis.crypto, 'randomUUID', {
      value: undefined,
      configurable: true,
    });
    Object.defineProperty(globalThis.crypto, 'getRandomValues', {
      value: undefined,
      configurable: true,
    });
    const random = jest.spyOn(Math, 'random').mockReturnValue(0.5);

    const uuid = UUID.createUUID();

    expect(UUID.isValidUUID(uuid)).toEqual(true);
    expect(random).toHaveBeenCalled();

    random.mockRestore();
    Object.defineProperty(globalThis.crypto, 'randomUUID', {
      value: originalRandomUUID,
      configurable: true,
    });
    Object.defineProperty(globalThis.crypto, 'getRandomValues', {
      value: originalGetRandomValues,
      configurable: true,
    });
  });

  it('should use Math.random if crypto is not available at all', () => {
    const random = jest.spyOn(Math, 'random').mockReturnValue(0.5);

    withGlobal('crypto', undefined, () => {
      expect(UUID.isValidUUID(UUID.createUUID())).toEqual(true);
    });

    expect(random).toHaveBeenCalled();
    random.mockRestore();
  });

  it('should add the high-precision timer if performance is available', () => {
    const now = jest.spyOn(globalThis.performance, 'now');
    const random = jest.spyOn(Math, 'random').mockReturnValue(0.5);

    withGlobal('crypto', undefined, () => {
      expect(UUID.isValidUUID(UUID.createUUID())).toEqual(true);
    });

    expect(now).toHaveBeenCalledTimes(1);
    now.mockRestore();
    random.mockRestore();
  });

  it('should create a valid uuid without crypto and without performance', () => {
    const random = jest.spyOn(Math, 'random').mockReturnValue(0.5);

    withGlobal('crypto', undefined, () => {
      withGlobal('performance', undefined, () => {
        expect(UUID.isValidUUID(UUID.createUUID())).toEqual(true);
      });
    });

    expect(random).toHaveBeenCalled();
    random.mockRestore();
  });

  it('should create an valid uuid string', () => {
    const uuid = UUID.createUUID();
    const isValidUUID = UUID.isValidUUID(uuid);
    expect(isValidUUID).toEqual(true);
  });
});

describe('constructor test without parameter', () => {
  it('should create an valid uuid string', () => {
    const uuid = new UUID();
    const isValidUUID = UUID.isValidUUID(uuid.toString());
    expect(isValidUUID).toEqual(true);
  });
});
