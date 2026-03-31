import {  type ExplodingkittensGameClient, type PlayerClient } from '@ft_transcendence/shared';

export interface OpponentProfilesProps {
  opponents: PlayerClient[];
}

export function OpponentProfiles({ opponents }: OpponentProfilesProps) {
    return (
    <div className="flex gap-4 justify-center">
        {
          opponents.map((opponent:PlayerClient)=>(
            <div className="text-center flex flex-col text-2xl" key={opponent.id}>
              <div className="bg-primary text-white rounded-full px-4 py-2">{opponent.name}</div>
              <div className="">{opponent.hand_count}</div>
            </div>
          )
        )}
    </div>
    );
}