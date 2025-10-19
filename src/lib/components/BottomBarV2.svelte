<script lang="ts">
	import { guiState, updateQueryText } from '$lib/stores/guiStore.js';
	import { onMount } from 'svelte';
	import Input from '$lib/ui/Input.svelte';
	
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
		class="fixed bottom-0 left-0 right-0 z-50 bg-[#f8f9fa] border-t border-[#e5e7eb] px-6 py-4 {isVisible ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'}"
		role="search"
		aria-label="Query interface"
		style="transition: {prefersReducedMotion ? 'none' : 'all 0.4s ease'};"
	>
		<form on:submit={handleSubmit}>
			<input
				bind:this={queryInput}
				type="text"
				placeholder="Continue your exploration..."
				bind:value={$guiState.queryText}
				on:input={handleInput}
				on:keydown={handleKeydown}
				class="w-full h-12 bg-[#fefefe] border-0 px-4 py-3 text-base placeholder:text-[#6b7280] focus:outline-none focus:ring-2 focus:ring-[#3b82f6] focus:ring-offset-2 rounded-lg shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
				aria-label="Search query"
				autocomplete="off"
			/>
		</form>
	</div>
{/if}

<style>
	/* Reduced motion support */
	:global(.prefers-reduced-motion *) {
		transition: none !important;
		animation: none !important;
	}
</style>
