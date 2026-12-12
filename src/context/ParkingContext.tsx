import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export interface Vehicle {
  id: string;
  plate: string;
  model: string;
  type: 'Xe máy' | 'Xe máy điện';
  verified: boolean;
}

export interface Transaction {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  time: string;
  amount: number; // negative for debit, positive for credit
  category: 'parking' | 'topup' | 'pass';
  zone?: string;
  plate?: string;
}

export interface ParkingZone {
  id: 'A1A2' | 'KHUB' | 'KTX';
  shortName: string;
  name: string;
  occupied: number;
  capacity: number;
  floors: string;
  avgWaitSec: number;
  rows: string[];
}

export interface ParkedLocation {
  isParked: boolean;
  zoneId: 'A1A2' | 'KHUB' | 'KTX';
  zoneName: string;
  spotCode: string; // e.g. "Ô B-27"
  floorDetail: string; // e.g. "Tầng trệt · Dãy B2"
  row: string;
  checkInTime: string; // e.g. "09:12 · 10/12/2026"
  savedAt: string; // e.g. "09:13"
}

export interface PlateReport {
  id: string;
  cameraPlate: string;
  correctPlate: string;
  note: string;
  time: string;
  status: 'Đã xử lý' | 'Đang chờ chốt';
}

interface ParkingContextValue {
  student: {
    name: string;
    msv: string;
    faculty: string;
    className: string;
  };
  vehicles: Vehicle[];
  activeVehicle: Vehicle;
  selectVehicle: (id: string) => void;
  addVehicle: (plate: string, model: string, type: 'Xe máy' | 'Xe máy điện') => void;

  // Dynamic QR & Offline
  qrSecondsLeft: number;
  qrSeed: number;
  totpCode: string;
  isOfflineMode: boolean;
  setOfflineMode: (val: boolean) => void;
  forceRefreshQr: () => void;

  // Wallet
  balance: number;
  passType: 'single' | 'monthly';
  monthlyPlanName: string | null;
  monthlyExpiry: string | null;
  autoDeduct: boolean;
  setAutoDeduct: (val: boolean) => void;
  transactions: Transaction[];
  topUp: (amount: number, method: string) => void;
  subscribeMonthly: (planName: string, price: number, durationLabel: string) => boolean;

  // Zones (Heatmap)
  zones: ParkingZone[];
  lastUpdated: string;
  refreshZones: () => void;

  // Location & Session
  location: ParkedLocation;
  updateParkedLocation: (zoneId: 'A1A2' | 'KHUB' | 'KTX', row: string, spotNumber: string) => void;
  simulateCheckIn: (zoneId?: 'A1A2' | 'KHUB' | 'KTX') => void;
  simulateCheckOut: () => { feeCharged: number; receiptTx: Transaction };

  // Plate Reports
  plateReports: PlateReport[];
  submitPlateReport: (cameraPlate: string, correctPlate: string, note: string) => PlateReport;
}

const INITIAL_VEHICLES: Vehicle[] = [
  {
    id: 'v1',
    plate: '29E2-456.78',
    model: 'Honda Vision 110cc · Trắng',
    type: 'Xe máy',
    verified: true,
  },
  {
    id: 'v2',
    plate: '29MD1-889.12',
    model: 'VinFast Klara S · Xanh Navy',
    type: 'Xe máy điện',
    verified: true,
  },
];

const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-101',
    title: 'Gửi xe theo lượt',
    subtitle: 'Khu B · 10/12/2026',
    date: '10/12/2026',
    time: '09:12',
    amount: -5000,
    category: 'parking',
    zone: 'Khu B',
    plate: '29E2-456.78',
  },
  {
    id: 'tx-102',
    title: 'Nạp tiền vào ví',
    subtitle: 'Ví gửi xe PTIT · 09/12/2026',
    date: '09/12/2026',
    time: '18:30',
    amount: 100000,
    category: 'topup',
  },
  {
    id: 'tx-103',
    title: 'Gửi xe theo lượt',
    subtitle: 'Khu A1 - A2 · 08/12/2026',
    date: '08/12/2026',
    time: '07:46',
    amount: -5000,
    category: 'parking',
    zone: 'Khu A1 - A2',
    plate: '29E2-456.78',
  },
  {
    id: 'tx-104',
    title: 'Gửi xe theo lượt',
    subtitle: 'Hầm Ký túc xá · 07/12/2026',
    date: '07/12/2026',
    time: '13:04',
    amount: -5000,
    category: 'parking',
    zone: 'Hầm Ký túc xá',
    plate: '29E2-456.78',
  },
];

const INITIAL_ZONES: ParkingZone[] = [
  {
    id: 'A1A2',
    shortName: 'A1 - A2',
    name: 'Khu A1 - A2',
    occupied: 392,
    capacity: 400,
    floors: 'Sân ngoài trời · Gần giảng đường A2',
    avgWaitSec: 18,
    rows: ['A1', 'A2', 'A3', 'A4'],
  },
  {
    id: 'KHUB',
    shortName: 'Khu B',
    name: 'Khu B',
    occupied: 165,
    capacity: 300,
    floors: 'Tầng trệt · Mái che thoáng',
    avgWaitSec: 3,
    rows: ['B1', 'B2', 'B3', 'B4'],
  },
  {
    id: 'KTX',
    shortName: 'Hầm Ký túc xá',
    name: 'Hầm Ký túc xá',
    occupied: 410,
    capacity: 500,
    floors: 'Hầm B1 – B5 · Có hỗ trợ Offline QR',
    avgWaitSec: 6,
    rows: ['K1', 'K2', 'K3', 'K4'],
  },
];

const INITIAL_LOCATION: ParkedLocation = {
  isParked: true,
  zoneId: 'KHUB',
  zoneName: 'Khu B',
  spotCode: 'Ô B-27',
  floorDetail: 'Tầng trệt · Dãy B2',
  row: 'B2',
  checkInTime: '09:12 · 10/12/2026',
  savedAt: '09:13',
};

function generateTotp(seed: number): string {
  const n = ((seed * 2654435761) >>> 0) % 1000000;
  const s = n.toString().padStart(6, '0');
  return `${s.slice(0, 3)} ${s.slice(3)}`;
}

function getNowHHMM(): string {
  const d = new Date();
  const hh = d.getHours().toString().padStart(2, '0');
  const mm = d.getMinutes().toString().padStart(2, '0');
  return `${hh}:${mm}`;
}

const ParkingContext = createContext<ParkingContextValue | null>(null);

export function ParkingProvider({ children }: { children: React.ReactNode }) {
  const [vehicles, setVehicles] = useState<Vehicle[]>(INITIAL_VEHICLES);
  const [activeVehicleId, setActiveVehicleId] = useState<string>('v1');

  const [qrSecondsLeft, setQrSecondsLeft] = useState<number>(24);
  const [qrSeed, setQrSeed] = useState<number>(20261210);
  const [isOfflineMode, setOfflineMode] = useState<boolean>(false);

  const [balance, setBalance] = useState<number>(125000);
  const [passType, setPassType] = useState<'single' | 'monthly'>('single');
  const [monthlyPlanName, setMonthlyPlanName] = useState<string | null>(null);
  const [monthlyExpiry, setMonthlyExpiry] = useState<string | null>(null);
  const [autoDeduct, setAutoDeduct] = useState<boolean>(true);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);

  const [zones, setZones] = useState<ParkingZone[]>(INITIAL_ZONES);
  const [lastUpdated, setLastUpdated] = useState<string>('09:41');

  const [location, setLocation] = useState<ParkedLocation>(INITIAL_LOCATION);
  const [plateReports, setPlateReports] = useState<PlateReport[]>([
    {
      id: 'rep-1',
      cameraPlate: '29E2-456.7B',
      correctPlate: '29E2-456.78',
      note: 'Biển dính bùn nhẹ khi trời mưa',
      time: '08/12/2026 · 07:45',
      status: 'Đã xử lý',
    },
  ]);

  useEffect(() => {
    const timer = setInterval(() => {
      setQrSecondsLeft((prev) => {
        if (prev <= 1) {
          setQrSeed((s) => s + 137);
          return 24;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const activeVehicle = useMemo(
    () => vehicles.find((v) => v.id === activeVehicleId) ?? vehicles[0],
    [vehicles, activeVehicleId]
  );

  const totpCode = useMemo(() => generateTotp(qrSeed), [qrSeed]);

  const forceRefreshQr = () => {
    setQrSeed((s) => s + 97);
    setQrSecondsLeft(24);
  };

  const selectVehicle = (id: string) => setActiveVehicleId(id);

  const addVehicle = (plate: string, model: string, type: 'Xe máy' | 'Xe máy điện') => {
    const newV: Vehicle = {
      id: `v-${Date.now()}`,
      plate: plate.toUpperCase().trim(),
      model: model.trim() || `${type} PTIT`,
      type,
      verified: true,
    };
    setVehicles((prev) => [...prev, newV]);
    setActiveVehicleId(newV.id);
  };

  const topUp = (amount: number, method: string) => {
    setBalance((b) => b + amount);
    const nowTime = getNowHHMM();
    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      title: 'Nạp tiền vào ví',
      subtitle: `${method} · 10/12/2026`,
      date: '10/12/2026',
      time: nowTime,
      amount,
      category: 'topup',
    };
    setTransactions((prev) => [tx, ...prev]);
  };

  const subscribeMonthly = (planName: string, price: number, durationLabel: string): boolean => {
    if (balance < price) return false;
    setBalance((b) => b - price);
    setPassType('monthly');
    setMonthlyPlanName(planName);
    setMonthlyExpiry(durationLabel);
    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      title: `Đăng ký ${planName}`,
      subtitle: `${durationLabel} · 10/12/2026`,
      date: '10/12/2026',
      time: getNowHHMM(),
      amount: -price,
      category: 'pass',
      plate: activeVehicle.plate,
    };
    setTransactions((prev) => [tx, ...prev]);
    return true;
  };

  const refreshZones = () => {
    setZones((prev) =>
      prev.map((z) => {
        const delta = Math.floor(Math.random() * 11) - 5;
        const nextOcc = Math.max(20, Math.min(z.capacity, z.occupied + delta));
        return { ...z, occupied: nextOcc };
      })
    );
    setLastUpdated(getNowHHMM());
  };

  const updateParkedLocation = (zoneId: 'A1A2' | 'KHUB' | 'KTX', row: string, spotNumber: string) => {
    const zone = zones.find((z) => z.id === zoneId) ?? zones[1];
    const floorPrefix =
      zoneId === 'KTX' ? 'Hầm B2' : zoneId === 'A1A2' ? 'Sân ngoài trời' : 'Tầng trệt';
    setLocation({
      isParked: true,
      zoneId,
      zoneName: zone.name,
      spotCode: `Ô ${spotNumber}`,
      floorDetail: `${floorPrefix} · Dãy ${row}`,
      row,
      checkInTime: location.checkInTime,
      savedAt: getNowHHMM(),
    });
  };

  const simulateCheckIn = (zoneId: 'A1A2' | 'KHUB' | 'KTX' = 'KHUB') => {
    const zone = zones.find((z) => z.id === zoneId) ?? zones[1];
    const nowTime = getNowHHMM();
    const row = zone.rows[1] ?? zone.rows[0];
    const bayNum = `${row[0]}-${Math.floor(12 + Math.random() * 25)}`;
    const floorPrefix =
      zoneId === 'KTX' ? 'Hầm B2' : zoneId === 'A1A2' ? 'Sân ngoài trời' : 'Tầng trệt';

    setLocation({
      isParked: true,
      zoneId,
      zoneName: zone.name,
      spotCode: `Ô ${bayNum}`,
      floorDetail: `${floorPrefix} · Dãy ${row}`,
      row,
      checkInTime: `${nowTime} · 10/12/2026`,
      savedAt: nowTime,
    });
    setZones((prev) =>
      prev.map((z) => (z.id === zoneId ? { ...z, occupied: Math.min(z.capacity, z.occupied + 1) } : z))
    );
    forceRefreshQr();
  };

  const simulateCheckOut = () => {
    const fee = passType === 'monthly' ? 0 : 5000;
    const nowTime = getNowHHMM();
    if (fee > 0) {
      setBalance((b) => Math.max(0, b - fee));
    }
    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      title: passType === 'monthly' ? 'Gửi xe (Vé tháng · 0đ)' : 'Gửi xe theo lượt',
      subtitle: `${location.zoneName} · 10/12/2026`,
      date: '10/12/2026',
      time: nowTime,
      amount: -fee,
      category: 'parking',
      zone: location.zoneName,
      plate: activeVehicle.plate,
    };
    setTransactions((prev) => [tx, ...prev]);
    setZones((prev) =>
      prev.map((z) =>
        z.id === location.zoneId ? { ...z, occupied: Math.max(0, z.occupied - 1) } : z
      )
    );
    setLocation((prev) => ({ ...prev, isParked: false }));
    forceRefreshQr();
    return { feeCharged: fee, receiptTx: tx };
  };

  const submitPlateReport = (cameraPlate: string, correctPlate: string, note: string): PlateReport => {
    const rep: PlateReport = {
      id: `rep-${Date.now()}`,
      cameraPlate: cameraPlate.toUpperCase().trim(),
      correctPlate: correctPlate.toUpperCase().trim(),
      note: note.trim() || 'Yêu cầu xác nhận nhanh tại chốt bảo vệ',
      time: `10/12/2026 · ${getNowHHMM()}`,
      status: 'Đã xử lý',
    };
    setPlateReports((prev) => [rep, ...prev]);
    return rep;
  };

  const value: ParkingContextValue = {
    student: {
      name: 'Nguyễn Minh Quân',
      msv: 'B25DCCC112',
      faculty: 'Công nghệ Thông tin',
      className: 'D25CQCN05-B',
    },
    vehicles,
    activeVehicle,
    selectVehicle,
    addVehicle,
    qrSecondsLeft,
    qrSeed,
    totpCode,
    isOfflineMode,
    setOfflineMode,
    forceRefreshQr,
    balance,
    passType,
    monthlyPlanName,
    monthlyExpiry,
    autoDeduct,
    setAutoDeduct,
    transactions,
    topUp,
    subscribeMonthly,
    zones,
    lastUpdated,
    refreshZones,
    location,
    updateParkedLocation,
    simulateCheckIn,
    simulateCheckOut,
    plateReports,
    submitPlateReport,
  };

  return <ParkingContext.Provider value={value}>{children}</ParkingContext.Provider>;
}

export function useParking() {
  const ctx = useContext(ParkingContext);
  if (!ctx) throw new Error('useParking must be used inside ParkingProvider');
  return ctx;
}
