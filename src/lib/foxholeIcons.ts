/**
 * Foxhole Icon System
 *
 * Maps icon type IDs from WarAPI to displayable icon configurations.
 * Uses faction-specific colors for team-controlled structures.
 *
 * Icon Types Reference: https://github.com/clapfoot/warapi
 */

export interface IconConfig {
  name: string
  color: string
  size: number
  imageUrl?: string
}

type TeamId = 'WARDENS' | 'COLONIALS' | 'NONE'

/**
 * Complete mapping of Foxhole icon types to structure names
 * Source: Foxhole WarAPI documentation
 */
export const ICON_TYPE_MAP: Record<number, string> = {
  5: 'Town Hall',
  6: 'Relic Base',
  7: 'Field Hospital',
  8: 'Vehicle Factory',
  9: 'Armory',
  10: 'Supply Station',
  11: 'Workshop',
  12: 'Manufacturing Plant',
  13: 'Refinery',
  14: 'Shipyard',
  15: 'Engineering Center',
  16: 'Mass Production Factory',
  17: 'Seaport',
  18: 'Coastal Gun',
  19: 'Construction Yard',
  20: 'Component Mine',
  21: 'Sulfur Mine',
  22: 'Storage Depot',
  23: 'Factory',
  24: 'Garrison Station',
  25: 'Ammo Factory',
  26: 'Rocket Site',
  27: 'Salvage Field',
  28: 'Component Field',
  29: 'Fuel Field',
  30: 'Sulfur Field',
  31: 'Coal Field',
  32: 'Oil Well',
  33: 'Town Base',
  34: 'Storm Cannon',
  35: 'Intel Center',
  36: 'Coal Refinery',
  37: 'Oil Refinery',
  38: 'Component Mine',
  39: 'Sulfur Mine',
  40: 'Oil Well',
  41: 'Salvage Mine',
  42: 'Construction Yard',
  43: 'Component Field',
  44: 'Fuel Field',
  45: 'Relic Base',
  46: 'Mass Production Factory',
  47: 'Seaport',
  48: 'Construction Yard',
  49: 'Component Mine',
  50: 'Sulfur Mine',
  51: 'Storage Depot',
  52: 'Factory',
  53: 'Garrison Station',
  54: 'Ammo Factory',
  55: 'Rocket Site',
  56: 'Town Base T1',
  57: 'Town Base T2',
  58: 'Town Base T3',
  59: 'Storm Cannon',
  60: 'Intel Center',
  61: 'Coal Field',
  62: 'Oil Field',
  63: 'Sulfur Field',
  64: 'Salvage Field',
  65: 'Component Field',
  66: 'Fuel Field',
  67: 'Observation Tower',
  68: 'Fort',
  69: 'Trench Network',
  70: 'Rocket Target',
  71: 'Rocket Ground Zero',
  72: 'Safe House',
  73: 'Relic Base',
  74: 'Bunker Base',
  75: 'Outpost',
  76: 'Forward Base',
  77: 'Town Hall',
  78: 'Keep',
  79: 'Encampment',
  80: 'Camp',
  81: 'Safehouse',
  82: 'Hospital',
  83: 'Weather Station',
  84: 'Mortar House',
  85: 'Rocket Battery',
  86: 'Artillery Station',
  87: 'Large Ship',
  88: 'Barge',
  89: 'World Map Tent',
  90: 'Forward Operations Base',
}

/**
 * Faction color mapping
 */
const FACTION_COLORS: Record<TeamId, string> = {
  WARDENS: '#4F46E5',    // Blue
  COLONIALS: '#059669',  // Green
  NONE: '#6B7280',       // Gray
}

/**
 * Map iconType to Asset repository icon filename
 */
function getIconImageUrl(iconType: number, teamId: TeamId): string | undefined {
  const baseUrl = 'https://raw.githubusercontent.com/the-fellowship-of-the-warapi/Assets/master/Map%20Icons'

  const factionSuffix = teamId === 'WARDENS' ? 'Warden' : teamId === 'COLONIALS' ? 'Colonial' : ''

  const iconMap: Record<number, string> = {
    5: 'Bases/MapIconTownHall',
    6: 'Bases/MapIconRelicBase',
    7: 'Production/MapIconHospital',
    8: 'Production/MapIconVehicleFactory',
    9: 'Production/MapIconArmory',
    12: 'Production/MapIconManufacturingPlant',
    13: 'Production/MapIconRefinery',
    14: 'Production/MapIconShipyard',
    16: 'Production/MapIconMassProductionFactory',
    17: 'Production/MapIconSeaport',
    18: 'Bases/MapIconCoastalGun',
    19: 'Production/MapIconConstructionYard',
    20: 'Resources/MineComponents',
    21: 'Resources/MineSulfur',
    22: 'Production/MapIconStorageFacility',
    23: 'Production/MapIconFactory',
    27: 'Resources/ResourceSalvage',
    28: 'Resources/ResourceComponents',
    30: 'Resources/ResourceSulfur',
    31: 'Resources/MapIconCoal',
    32: 'Resources/MapIconFacilityMineOilRig',
    33: 'Bases/MapIconTownBaseTier1',
    34: 'Bases/MapIconStormcannon',
    35: 'Bases/MapIconIntelcenter',
    38: 'Resources/MineComponents',
    39: 'Resources/MineSulfur',
    40: 'Resources/MineOil',
    41: 'Resources/MineSalvage',
    45: 'Bases/MapIconRelicBase',
    46: 'Production/MapIconMassProductionFactory',
    47: 'Production/MapIconSeaport',
    48: 'Production/MapIconConstructionYard',
    49: 'Resources/MineComponents',
    50: 'Resources/MineSulfur',
    51: 'Production/MapIconStorageFacility',
    52: 'Production/MapIconFactory',
    54: 'Production/MapIconAmmofactory',
    56: 'Bases/MapIconTownBaseTier1',
    57: 'Bases/MapIconTownBaseTier2',
    58: 'Bases/MapIconTownBaseTier3',
    59: 'Bases/MapIconStormcannon',
    60: 'Bases/MapIconIntelcenter',
    61: 'Resources/MapIconCoal',
    62: 'Resources/MineOil',
    63: 'Resources/ResourceSulfur',
    64: 'Resources/ResourceSalvage',
    65: 'Resources/ResourceComponents',
    67: 'Bases/MapIconObservationtower',
    68: 'Bases/MapIconFort',
    72: 'Bases/MapIconSafehouse',
    73: 'Bases/MapIconRelicBase',
    74: 'Bases/MapIconBunkerBase',
    77: 'Bases/MapIconTownHall',
    78: 'Bases/MapIconKeep',
    81: 'Bases/MapIconSafehouse',
    82: 'Production/MapIconHospital',
    83: 'Bases/MapIconWeatherstation',
    84: 'Bases/MapIconMortarHouse',
  }

  const iconPath = iconMap[iconType]
  if (!iconPath) return undefined

  if (factionSuffix && (iconPath.includes('Bases/') || iconPath.includes('Armory') || iconPath.includes('Factory') || iconPath.includes('Construction'))) {
    if (iconPath.includes('Safehouse')) {
      return `${baseUrl}/${iconPath}.png`
    }
    return `${baseUrl}/${iconPath}${factionSuffix}.png`
  }

  return `${baseUrl}/${iconPath}.png`
}

/**
 * Get icon configuration for a given icon type and team
 *
 * @param iconType - Numeric icon type from WarAPI
 * @param teamId - Faction controlling the structure
 * @returns Icon configuration with name, color, size, and image URL
 *
 * @example
 * getIconConfig(40, 'WARDENS') // Oil Well controlled by Wardens
 * // Returns: { name: 'Oil Well', color: '#4F46E5', size: 24, imageUrl: '...' }
 */
export function getIconConfig(iconType: number, teamId: TeamId): IconConfig {
  const name = ICON_TYPE_MAP[iconType] || `Unknown Structure (Type ${iconType})`
  const color = FACTION_COLORS[teamId] || FACTION_COLORS.NONE
  const imageUrl = getIconImageUrl(iconType, teamId)

  if (!ICON_TYPE_MAP[iconType]) {
    console.warn(`Missing icon type mapping for iconType ${iconType}`)
  }

  return {
    name,
    color,
    size: 24,
    imageUrl,
  }
}
