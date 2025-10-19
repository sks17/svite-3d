<script lang="ts">
	import { guiState, submitQuery, dismissIsland, updateQueryText } from '$lib/stores/guiStore.js';
	import { onMount } from 'svelte';
	
	let queryInput: HTMLInputElement;
	let prefersReducedMotion = false;
	
	$: isVisible = $guiState.island === 'visible';
	
	onMount(() => {
		prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		// Focus the input on mount
		setTimeout(() => queryInput?.focus(), 100);
	});
	
	function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		const query = queryInput.value.trim();
		if (query) {
			submitQuery(query);
		}
	}
	
	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			dismissIsland();
		}
	}
	
	function handleInput() {
		updateQueryText(queryInput.value);
	}
</script>

<!-- Central Island -->
{#if isVisible}
	<div 
		class="central-island"
		class:hidden={!isVisible}
		role="main"
		aria-label="Query interface"
	>
		<div class="island-content">
			<!-- Logo -->
			<div class="logo-section">
				<div class="logo" role="img" aria-label="3D Force Graph">📊</div>
				<h1 class="title">3D Force Graph</h1>
				<p class="subtitle">Explore your data in three dimensions</p>
			</div>
			
			<!-- Query Input -->
			<form on:submit={handleSubmit} class="query-form">
				<div class="input-container">
					<input
						bind:this={queryInput}
						type="text"
						placeholder="Enter your query..."
						value={$guiState.queryText}
						on:input={handleInput}
						on:keydown={handleKeydown}
						class="query-input"
						aria-label="Search query"
						autocomplete="off"
					/>
					<button 
						type="submit" 
						class="submit-button"
						aria-label="Submit query"
						disabled={!$guiState.queryText.trim()}
					>
						<span aria-hidden="true">→</span>
					</button>
				</div>
			</form>
			
			<!-- Dismiss hint -->
			<p class="dismiss-hint">Press Escape to dismiss</p>
		</div>
	</div>
{/if}

<style>
	.central-island {
		position: fixed;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		z-index: 100;
		background: rgba(255, 255, 255, 0.95);
		backdrop-filter: blur(12px);
		border: 1px solid rgba(0, 0, 0, 0.1);
		border-radius: 24px;
		box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
		padding: 32px;
		max-width: 480px;
		width: 90vw;
		transition: all 0.4s ease;
	}
	
	.central-island.hidden {
		opacity: 0;
		transform: translate(-50%, -50%) scale(0.95);
		pointer-events: none;
	}
	
	.island-content {
		text-align: center;
	}
	
	.logo-section {
		margin-bottom: 32px;
	}
	
	.logo {
		font-size: 48px;
		margin-bottom: 16px;
	}
	
	.title {
		font-size: 28px;
		font-weight: 600;
		color: #2c3e50;
		margin: 0 0 8px 0;
		line-height: 1.2;
	}
	
	.subtitle {
		font-size: 16px;
		color: #6c757d;
		margin: 0;
		line-height: 1.4;
	}
	
	.query-form {
		margin-bottom: 16px;
	}
	
	.input-container {
		display: flex;
		background: white;
		border: 2px solid #e9ecef;
		border-radius: 16px;
		overflow: hidden;
		transition: border-color 0.2s ease;
	}
	
	.input-container:focus-within {
		border-color: #007bff;
		box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
	}
	
	.query-input {
		flex: 1;
		padding: 16px 20px;
		border: none;
		background: transparent;
		font-size: 16px;
		color: #2c3e50;
		outline: none;
	}
	
	.query-input::placeholder {
		color: #adb5bd;
	}
	
	.submit-button {
		padding: 16px 20px;
		background: #007bff;
		border: none;
		color: white;
		cursor: pointer;
		transition: background-color 0.2s ease;
		font-size: 18px;
		line-height: 1;
	}
	
	.submit-button:hover:not(:disabled) {
		background: #0056b3;
	}
	
	.submit-button:disabled {
		background: #6c757d;
		cursor: not-allowed;
	}
	
	.submit-button:focus {
		outline: 2px solid #007bff;
		outline-offset: 2px;
	}
	
	.dismiss-hint {
		font-size: 14px;
		color: #adb5bd;
		margin: 0;
	}
	
	/* Reduced motion support */
	:global(.prefers-reduced-motion *) {
		transition: none !important;
		animation: none !important;
	}
</style>
