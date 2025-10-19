<script lang="ts">
	import { guiState, submitQuery, dismissIsland, updateQueryText } from '$lib/stores/guiStore.js';
	import { onMount } from 'svelte';
	import Input from '$lib/ui/Input.svelte';
	import Button from '$lib/ui/Button.svelte';
	import Card from '$lib/ui/Card.svelte';
	// Simple icon emojis to avoid import issues
	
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
		class="fixed inset-0 z-40 flex items-center justify-center {!isVisible ? 'opacity-0 scale-95 pointer-events-none' : ''}"
		role="main"
		aria-label="Query interface"
		style="transition: {prefersReducedMotion ? 'none' : 'all 0.4s ease'};"
	>
		<!-- Transparent background overlay -->
		<div class="absolute inset-0 bg-white/80 backdrop-blur-sm"></div>
		
		<!-- Central card with off-white surface and subtle shadow -->
		<div class="relative w-full max-w-lg mx-4 p-8 bg-[#fefefe] rounded-2xl shadow-[0_8px_16px_rgba(0,0,0,0.1)] border border-[#e5e7eb]">
			<div class="text-center">
				<!-- Logo -->
				<div class="mb-8">
					<div class="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-2xl mb-4">
						<span class="text-3xl">📊</span>
					</div>
					<h1 class="text-2xl font-semibold text-gray-900 mb-2">3D Force Graph</h1>
					<p class="text-gray-600">Explore your data in three dimensions</p>
				</div>
				
				<!-- Query Input -->
				<form on:submit={handleSubmit} class="space-y-4">
					<div class="relative">
						<input
							bind:this={queryInput}
							type="text"
							placeholder="Enter your query..."
							bind:value={$guiState.queryText}
							on:input={handleInput}
							on:keydown={handleKeydown}
							class="w-full pr-12 flex h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
							aria-label="Search query"
							autocomplete="off"
						/>
						<button
							type="submit"
							class="absolute right-1 top-1 w-8 h-8 rounded-full bg-[#3b82f6] text-white flex items-center justify-center hover:bg-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#3b82f6] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
							disabled={!$guiState.queryText.trim()}
							aria-label="Submit query"
						>
							<span class="text-sm">→</span>
						</button>
					</div>
				</form>
				
				<!-- Dismiss hint -->
				<p class="text-sm text-gray-500 mt-4">Press Escape to dismiss</p>
			</div>
		</div>
	</div>
{/if}

<style>
	/* Reduced motion support */
	:global(.prefers-reduced-motion *) {
		transition: none !important;
		animation: none !important;
	}
</style>
