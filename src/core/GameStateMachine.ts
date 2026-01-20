import { GameState, GameEvent } from "./types";
import { EventBus } from "./EventBus";

export class GameStateMachine {
    setState(state: GameState) {
      this.transition(state);
    }
    private state: GameState = GameState.IDLE;

    constructor(private bus: EventBus){}

    private transition(next:GameState){
        if(this.state === next) return;
        const prev = this.state;
        this.state = next;

        this.bus.emit(GameEvent.STATE_CHANGED, {prev, next});
    }
    
    getState(): GameState{
        return this.state;
    }

    spin(){
        if(this.state !== GameState.IDLE) return;
        this.transition(GameState.SPINNING);
        this.bus.emit(GameEvent.SPIN_STARTED);
    }

    applyResult(){
        if (this.state !== GameState.SPINNING) return;
        this.transition(GameState.RESULT);
        this.bus.emit(GameEvent.RESULT_RECEIVED);
    }
    
    reset(){
        if (this.state !== GameState.RESULT) return;
        this.transition(GameState.IDLE);
        this.bus.emit(GameEvent.RETURN_TO_IDLE);
    }
}


