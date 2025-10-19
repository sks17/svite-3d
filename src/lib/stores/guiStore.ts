import { writable } from 'svelte/store';
import type { Writable } from 'svelte/store';
import { isBrowser } from '../utils/ssr.js';

// State machine for GUI
export type IslandState = 'visible' | 'hidden';
export type BottomQueryState = 'hidden' | 'visible';

export interface GUIState {
	island: IslandState;
	bottomQuery: BottomQueryState;
	queryText: string;
}

const SESSION_KEY = 'gui-island-hidden';
const DEV_LOGGING = true; // Set to false to silence dev logs

// Initialize state with session persistence
function getInitialState(): GUIState {
	const islandHidden = isBrowser ? sessionStorage.getItem(SESSION_KEY) === 'true' : false;
	
	const state: GUIState = {
		island: islandHidden ? 'hidden' : 'visible',
		bottomQuery: islandHidden ? 'visible' : 'hidden',
		queryText: ''
	};
	
	if (DEV_LOGGING) {
		console.info('🏝️ GUI State initialized:', state);
	}
	
	return state;
}

export const guiState: Writable<GUIState> = writable(getInitialState());

/**
 * Dev-safe logging helper
 */
function logStateTransition(action: string, from: GUIState, to: GUIState): void {
	if (DEV_LOGGING) {
		console.info(`🔄 GUI State Transition [${action}]:`, {
			from: { island: from.island, bottomQuery: from.bottomQuery },
			to: { island: to.island, bottomQuery: to.bottomQuery },
			queryText: to.queryText
		});
	}
}

/**
 * Persist island hidden state to sessionStorage
 */
function persistIslandHidden(hidden: boolean): void {
	if (isBrowser) {
		if (hidden) {
			sessionStorage.setItem(SESSION_KEY, 'true');
		} else {
			sessionStorage.removeItem(SESSION_KEY);
		}
	}
}

/**
 * Submit query and transition to bottom bar
 */
export function submitQuery(query: string): void {
	const trimmedQuery = query.trim();
	
	guiState.update(currentState => {
		const newState: GUIState = {
			island: 'hidden',
			bottomQuery: 'visible',
			queryText: trimmedQuery
		};
		
		logStateTransition('submit', currentState, newState);
		persistIslandHidden(true);
		
		return newState;
	});
}

/**
 * Dismiss central island (via graph click or escape)
 */
export function dismissIsland(): void {
	guiState.update(currentState => {
		const newState: GUIState = {
			...currentState,
			island: 'hidden',
			bottomQuery: 'visible'
		};
		
		logStateTransition('dismiss', currentState, newState);
		persistIslandHidden(true);
		
		return newState;
	});
}

/**
 * Reset to initial state (clears session)
 */
export function resetGUI(): void {
	const newState = getInitialState();
	
	guiState.update(currentState => {
		logStateTransition('reset', currentState, newState);
		persistIslandHidden(false);
		
		return newState;
	});
}

/**
 * Update query text
 */
export function updateQueryText(text: string): void {
	guiState.update(state => ({
		...state,
		queryText: text
	}));
}

/**
 * Get current state for external use
 */
export function getCurrentState(): GUIState {
	let currentState: GUIState;
	guiState.subscribe(state => currentState = state)();
	return currentState!;
}
