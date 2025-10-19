<script lang="ts">
	import { guiState, updateQueryText } from '$lib/stores/guiStore.js';
	import { onMount } from 'svelte';
	
	let queryInput: HTMLInputElement;
	let prefersReducedMotion = false;
	
	$: isVisible = $guiState.bottomQuery === 'visible';
	
	// Focus the bottom input when it becomes visible
	$: if (isVisible && queryInput) {
		setTimeout(() => queryInput.focus(), 100);
	}
	
	onMount(() => {
		prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	});
	
	function handleInput() {
		updateQueryText(queryInput.value);
	}
	
	function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		// Handle query submission here
		console.log('Bottom query submitted:', queryInput.value);
	}
	
	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			queryInput.blur();
		}
	}
</script>

<!-- Bottom Bar -->
{#if isVisible}
	<div 
		class="bottom-bar"
		class:visible={isVisible}
		role="search"
		aria-label="Query interface"
	>
		<form on:submit={handleSubmit} class="query-form">
			<input
				bind:this={queryInput}
				type="text"
				placeholder="Continue your exploration..."
				value={$guiState.queryText}
				on:input={handleInput}
				on:keydown={handleKeydown}
				class="query-input"
				aria-label="Search query"
				autocomplete="off"
			/>
		</form>
	</div>
{/if}

<style>
	.bottom-bar {
		position: fixed;
		bottom: 16px;
		left: 16px;
		right: 16px;
		z-index: 100;
		background: rgba(255, 255, 255, 0.95);
		backdrop-filter: blur(12px);
		border: 1px solid rgba(0, 0, 0, 0.1);
		border-radius: 16px;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
		padding: 12px 20px;
		transform: translateY(100px);
		opacity: 0;
		transition: all 0.4s ease;
	}
	
	.bottom-bar.visible {
		transform: translateY(0);
		opacity: 1;
	}
	
	.query-form {
		width: 100%;
	}
	
	.query-input {
		width: 100%;
		padding: 16px 20px;
		background: white;
		border: 2px solid #e9ecef;
		border-radius: 12px;
		font-size: 16px;
		color: #2c3e50;
		outline: none;
		transition: border-color 0.2s ease;
	}
	
	.query-input:focus {
		border-color: #007bff;
		box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
	}
	
	.query-input::placeholder {
		color: #adb5bd;
	}
	
	/* Reduced motion support */
	:global(.prefers-reduced-motion *) {
		transition: none !important;
		animation: none !important;
	}
</style>
