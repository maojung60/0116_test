
export interface Participant {
  id: string;
  name: string;
}

export interface Group {
  id: number;
  name: string;
  members: Participant[];
}

export enum ViewMode {
  DATA_INPUT = 'DATA_INPUT',
  PRIZE_DRAW = 'PRIZE_DRAW',
  GROUPING = 'GROUPING'
}
