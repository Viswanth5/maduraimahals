/**
 * Utilities for owner-configurable Mahal Seating & Dining Capacity.
 * Never fabricates or assigns default capacities to unconfigured venues.
 */

export const EMPTY_SEATING_DINING_CAPACITY = {
  totalGuestCapacity: null,
  weddingSeatingCapacity: null,
  receptionSeatingCapacity: null,
  otherEventSeatingCapacity: null,
  diningCapacityPerBatch: null,
  diningTablesCount: null,
  seatsPerTable: null,
  diningBatchesCount: null,
  additionalDiningArrangements: '',
};

/**
 * Parse a form or DB numeric field into a positive integer or null.
 */
export function parseOptionalPositiveInt(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return null;
  return Math.round(num);
}

/**
 * Normalize seating & dining capacity from any venue/DB object without inventing defaults.
 */
export function normalizeSeatingDiningCapacity(source = {}) {
  const raw =
    source?.seatingDiningCapacity ||
    source?.seating_dining_capacity ||
    source?.config?.seatingDiningCapacity ||
    source ||
    {};

  return {
    totalGuestCapacity: parseOptionalPositiveInt(
      raw.totalGuestCapacity ?? raw.total_guest_capacity
    ),
    weddingSeatingCapacity: parseOptionalPositiveInt(
      raw.weddingSeatingCapacity ?? raw.wedding_seating_capacity
    ),
    receptionSeatingCapacity: parseOptionalPositiveInt(
      raw.receptionSeatingCapacity ?? raw.reception_seating_capacity
    ),
    otherEventSeatingCapacity: parseOptionalPositiveInt(
      raw.otherEventSeatingCapacity ?? raw.other_event_seating_capacity
    ),
    diningCapacityPerBatch: parseOptionalPositiveInt(
      raw.diningCapacityPerBatch ?? raw.dining_capacity_per_batch
    ),
    diningTablesCount: parseOptionalPositiveInt(
      raw.diningTablesCount ?? raw.dining_tables_count
    ),
    seatsPerTable: parseOptionalPositiveInt(
      raw.seatsPerTable ?? raw.seats_per_table
    ),
    diningBatchesCount: parseOptionalPositiveInt(
      raw.diningBatchesCount ?? raw.dining_batches_count
    ),
    additionalDiningArrangements:
      typeof (raw.additionalDiningArrangements ?? raw.additional_dining_arrangements) === 'string'
        ? (raw.additionalDiningArrangements ?? raw.additional_dining_arrangements).trim()
        : '',
  };
}

/**
 * Convert normalized capacity to form string values (empty string when unset).
 */
export function toCapacityFormState(source = {}) {
  const cap = normalizeSeatingDiningCapacity(source);
  return {
    totalGuestCapacity: cap.totalGuestCapacity !== null ? String(cap.totalGuestCapacity) : '',
    weddingSeatingCapacity: cap.weddingSeatingCapacity !== null ? String(cap.weddingSeatingCapacity) : '',
    receptionSeatingCapacity: cap.receptionSeatingCapacity !== null ? String(cap.receptionSeatingCapacity) : '',
    otherEventSeatingCapacity: cap.otherEventSeatingCapacity !== null ? String(cap.otherEventSeatingCapacity) : '',
    diningCapacityPerBatch: cap.diningCapacityPerBatch !== null ? String(cap.diningCapacityPerBatch) : '',
    diningTablesCount: cap.diningTablesCount !== null ? String(cap.diningTablesCount) : '',
    seatsPerTable: cap.seatsPerTable !== null ? String(cap.seatsPerTable) : '',
    diningBatchesCount: cap.diningBatchesCount !== null ? String(cap.diningBatchesCount) : '',
    additionalDiningArrangements: cap.additionalDiningArrangements || '',
  };
}

export function hasAnySeatingCapacity(cap) {
  if (!cap) return false;
  return Boolean(
    cap.totalGuestCapacity ||
    cap.weddingSeatingCapacity ||
    cap.receptionSeatingCapacity ||
    cap.otherEventSeatingCapacity
  );
}

export function hasAnyDiningCapacity(cap) {
  if (!cap) return false;
  return Boolean(
    cap.diningCapacityPerBatch ||
    cap.diningTablesCount ||
    cap.seatsPerTable ||
    cap.diningBatchesCount ||
    cap.additionalDiningArrangements
  );
}

export function hasAnyConfiguredCapacity(cap) {
  return hasAnySeatingCapacity(cap) || hasAnyDiningCapacity(cap);
}

/**
 * Derive a display string for total guest capacity only if configured.
 */
export function formatConfiguredGuestCapacity(cap) {
  const total = cap?.totalGuestCapacity;
  if (!total) return '';
  return `${Number(total).toLocaleString()} Guests`;
}

/**
 * Safely normalize a mahal's booking/service config so owner-created mahals
 * with partial `config` objects never crash with undefined `.catering` / `.packages`.
 */
export function normalizeVenueConfig(mahal) {
  const raw = mahal?.config || {};
  const defaultCateringPackages = [
    {
      id: 'std',
      name: 'Standard Veg Feast',
      pricePerPerson: Number(mahal?.cateringDetails?.vegPerPlate) || 450,
    },
  ];
  const defaultDecorPackages = [
    {
      id: 'std',
      name: 'Basic Mandapam Decor',
      price: Number(mahal?.decorDetails?.minDecorPrice) || 18000,
    },
  ];

  return {
    hallRentalPerDay:
      Number(
        raw.hallRentalPerDay ??
          raw.policies?.fullDayPrice ??
          mahal?.policies?.fullDayPrice ??
          mahal?.priceNum
      ) || 150000,
    includedRoomsCount:
      Number(raw.includedRoomsCount ?? mahal?.roomsDetails?.includedRooms) || 4,
    extraRoomPricePerNight:
      Number(raw.extraRoomPricePerNight ?? mahal?.roomsDetails?.extraRoomPrice) || 2500,
    roomCategories:
      Array.isArray(raw.roomCategories) && raw.roomCategories.length > 0
        ? raw.roomCategories
        : [
            {
              id: 'std',
              name: 'Standard AC Room',
              pricePerNight: Number(mahal?.roomsDetails?.extraRoomPrice) || 2500,
              isAvailable: true,
            },
          ],
    catering: {
      inHouseAvailable: raw.catering?.inHouseAvailable ?? mahal?.cateringDetails?.inHouse ?? true,
      outsideAllowed: raw.catering?.outsideAllowed ?? mahal?.cateringDetails?.outsideAllowed ?? true,
      outsideFee: Number(raw.catering?.outsideFee ?? 5000),
      vegOnly: raw.catering?.vegOnly ?? false,
      packages:
        Array.isArray(raw.catering?.packages) && raw.catering.packages.length > 0
          ? raw.catering.packages
          : defaultCateringPackages,
    },
    decoration: {
      inHouseAvailable: raw.decoration?.inHouseAvailable ?? mahal?.decorDetails?.inHouse ?? true,
      outsideAllowed: raw.decoration?.outsideAllowed ?? mahal?.decorDetails?.outsideAllowed ?? true,
      outsideFee: Number(raw.decoration?.outsideFee ?? 5000),
      packages:
        Array.isArray(raw.decoration?.packages) && raw.decoration.packages.length > 0
          ? raw.decoration.packages
          : defaultDecorPackages,
    },
    music: {
      inHouseAvailable: raw.music?.inHouseAvailable ?? true,
      outsideAllowed: raw.music?.outsideAllowed ?? true,
      outsideFee: Number(raw.music?.outsideFee ?? 0),
      inHousePrice: Number(raw.music?.inHousePrice ?? 15000),
      inHousePackageName: raw.music?.inHousePackageName || 'Traditional Nadaswaram & Orchestra',
    },
    advanceDepositPercent: Number(raw.advanceDepositPercent ?? 25),
    taxPercent: Number(raw.taxPercent ?? 18),
  };
}
