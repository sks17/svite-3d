<script lang="ts">
	import { onMount } from 'svelte';
	import Button from '$lib/ui/Button.svelte';
	import Tooltip from '$lib/ui/Tooltip.svelte';
	// Simple icon emojis to avoid import issues
	
	let isExpanded = false;
	let prefersReducedMotion = false;
	
	onMount(() => {
		prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	});
	
	function toggleExpanded() {
		isExpanded = !isExpanded;
	}
	
	// Accessibility button data (placeholder functionality)
	const accessibilityButtons = [
		{ id: 'contrast', label: 'High Contrast Mode', icon: '🔆' },
		{ id: 'font', label: 'Font Size', icon: '🔤' },
		{ id: 'navigation', label: 'Navigation Help', icon: '🧭' },
		{ id: 'feedback', label: 'Accessibility Feedback', icon: '💬' }
	];
</script>

<!-- Mini-rail container -->
<div 
	class="fixed top-4 left-4 z-50 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-xl shadow-sm transition-all duration-300 {isExpanded ? 'rounded-2xl' : ''}"
	role="complementary"
	aria-label="Accessibility controls"
>
	<!-- Logo -->
	<div class="p-2">
		<Tooltip content="Toggle accessibility controls">
			<button
				class="w-10 h-10 rounded-full bg-[#fefefe] border border-[#e5e7eb] flex items-center justify-center hover:bg-[#f8f9fa] focus:outline-none focus:ring-2 focus:ring-[#3b82f6] focus:ring-offset-2 transition-colors"
				on:click={toggleExpanded}
				aria-label="Toggle accessibility controls"
				aria-expanded={isExpanded}
			>
				<span class="text-lg">📊</span>
			</button>
		</Tooltip>
	</div>
	
	<!-- Accessibility buttons (shown when expanded) -->
	{#if isExpanded}
		<div class="flex flex-col gap-1 px-2 pb-2">
			{#each accessibilityButtons as button}
				<Tooltip content={button.label}>
					<button
						class="w-10 h-10 rounded-full bg-[#fefefe] border border-[#e5e7eb] flex items-center justify-center hover:bg-[#f8f9fa] focus:outline-none focus:ring-2 focus:ring-[#3b82f6] focus:ring-offset-2 transition-colors"
						aria-label={button.label}
					>
						<span class="text-sm">{button.icon}</span>
					</button>
				</Tooltip>
			{/each}
		</div>
	{/if}
</div>

<style>
	/* Reduced motion support */
	:global(.prefers-reduced-motion *) {
		transition: none !important;
		animation: none !important;
	}
</style>
