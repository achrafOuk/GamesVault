import { TeamDto } from "./dto/team.dto"

export const DEFAULT_FOOTBALL_CONFIG: TeamDto['config'] = {
  game_type: 'football',
  size: 2,
  time: 5,
  field_color: 'green',
}

export const DEFAULT_EXPLOADING_KITTENS_CONFIG: TeamDto['config'] = {
  game_type: 'explosion_kittens',
  size: 2,
}