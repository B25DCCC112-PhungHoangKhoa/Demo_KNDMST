export type ZoneId = 'A1A2' | 'KHUB' | 'KTX';

export const PTIT_GEO = {
  // Real OpenStreetMap coordinates of PTIT Hà Đông (Km10 Trần Phú / Nguyễn Trãi, Mộ Lao, Hà Đông, Hà Nội)
  campusCenter: [20.98095, 105.78706] as [number, number],
  mainGate: [20.98046, 105.78781] as [number, number],
  campusBounds: [
    [20.98018, 105.78786],
    [20.98052, 105.78816],
    [20.98174, 105.78762],
    [20.98192, 105.78636],
    [20.98114, 105.78596],
    [20.98042, 105.78642],
  ] as [number, number][],
  zones: {
    A1A2: {
      coord: [20.98092, 105.78742] as [number, number],
      shortLabel: 'A1 - A2',
      distanceMeters: 65,
      walkLabel: '~1 phút đi bộ',
      route: [
        [20.98046, 105.78781],
        [20.98068, 105.78762],
        [20.98092, 105.78742],
      ] as [number, number][],
    },
    KHUB: {
      coord: [20.98146, 105.78688] as [number, number],
      shortLabel: 'Khu B',
      distanceMeters: 135,
      walkLabel: '~2 phút đi bộ',
      route: [
        [20.98046, 105.78781],
        [20.98070, 105.78756],
        [20.98110, 105.78714],
        [20.98146, 105.78688],
      ] as [number, number][],
    },
    KTX: {
      coord: [20.98096, 105.78624] as [number, number],
      shortLabel: 'Hầm KTX',
      distanceMeters: 165,
      walkLabel: '~2,5 phút đi bộ',
      route: [
        [20.98046, 105.78781],
        [20.98068, 105.78754],
        [20.98084, 105.78692],
        [20.98096, 105.78624],
      ] as [number, number][],
    },
  },
};
