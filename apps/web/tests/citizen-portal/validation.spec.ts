import { PHOTO_MAX_BYTES, validatePhoto, validateReport } from '@/citizen-portal/lib/validation';

const values = {
  description: 'Water is covering the road.',
  type: 'Flash Flood' as const,
  urgency: 'Moderate' as const,
  district: 'Ta Khmau, Kandal',
  landmark: ' Near the market ',
  latitude: '',
  longitude: '',
};

describe('validateReport', () => {
  it('accepts a typed address without coordinates', () => {
    expect(validateReport(values).report).toEqual({
      category: 'FLOOD',
      description: 'Water is covering the road.',
      locationText: 'Near the market, Ta Khmau, Kandal',
    });
  });

  it('accepts coordinates without an address, including zero', () => {
    const result = validateReport({
      ...values,
      district: '',
      landmark: ' ',
      latitude: '0',
      longitude: '104.9',
    });
    expect(result.report).toEqual({
      category: 'FLOOD',
      description: 'Water is covering the road.',
      latitude: 0,
      longitude: 104.9,
    });
  });

  it('requires more than a district', () => {
    expect(validateReport({ ...values, landmark: '  ' }).errors).toHaveProperty('location');
  });

  it('rejects a single coordinate even when there is an address', () => {
    const { errors } = validateReport({ ...values, latitude: '11.5' });
    expect(Object.keys(errors ?? {})).toEqual(['longitude']);
  });

  it.each([
    ['90.1', '104', 'latitude'],
    ['-91', '104', 'latitude'],
    ['11', '180.5', 'longitude'],
    ['abc', '104', 'latitude'],
    ['Infinity', '104', 'latitude'],
  ])('rejects coordinates %s, %s', (latitude, longitude, field) => {
    const { errors } = validateReport({ ...values, latitude, longitude });
    expect(Object.keys(errors ?? {})).toEqual([field]);
  });

  it('checks the trimmed description length', () => {
    expect(validateReport({ ...values, description: '   short    ' }).errors).toHaveProperty(
      'description',
    );
    expect(validateReport({ ...values, description: 'a'.repeat(2001) }).errors).toHaveProperty(
      'description',
    );
    expect(validateReport({ ...values, description: 'a'.repeat(2000) }).errors).toBeNull();
  });
});

describe('validatePhoto', () => {
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0]);
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  it('accepts JPEG and PNG content', async () => {
    expect(await validatePhoto(new Blob([jpeg]))).toBeNull();
    expect(await validatePhoto(new Blob([png]))).toBeNull();
  });

  it('rejects other content that claims to be an image', async () => {
    expect(await validatePhoto(new Blob(['<svg></svg>'], { type: 'image/png' }))).toMatch(/JPEG/);
    expect(await validatePhoto(new Blob([]))).toMatch(/JPEG/);
  });

  it('allows exactly 5 MB and rejects anything larger', async () => {
    const padding = new Uint8Array(PHOTO_MAX_BYTES - jpeg.length);
    expect(await validatePhoto(new Blob([jpeg, padding]))).toBeNull();
    expect(await validatePhoto(new Blob([jpeg, padding, 'x']))).toMatch(/5 MB/);
  });
});
