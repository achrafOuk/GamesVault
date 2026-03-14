import type { OpponentProfilesProps, PlayerClient } from "../page";

export function OpponentProfiles({ opponents }: OpponentProfilesProps) {
    const visibleOpponents = opponents; // max displayed = 2
    return (
    <div className="flex gap-4 justify-center">
        {
          opponents.map((opponent:PlayerClient)=>(
            <div className="text-center flex flex-col text-2xl" key={opponent.id}>
              <div className="bg-primary text-white rounded-full px-4 py-2">{opponent.name}</div>
              {/* <img src={opponent.image} alt="img" className="w-24 h-24 rounded-full"/> */}
              <div className="">{opponent.hand_count}</div>
            </div>
          )
        )}
    </div>
    );
}