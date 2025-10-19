<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	
	export let content: string = '';
	export let disabled = false;
	
	let tooltipElement: HTMLDivElement;
	let show = false;
	
	const dispatch = createEventDispatcher();
	
	function handleMouseEnter() {
		if (!disabled) {
			show = true;
		}
	}
	
	function handleMouseLeave() {
		show = false;
	}
</script>

<div class="relative inline-block" role="tooltip" on:mouseenter={handleMouseEnter} on:mouseleave={handleMouseLeave}>
	<slot />
	
	{#if show && content && !disabled}
		<div
			bind:this={tooltipElement}
			class="absolute z-50 px-2 py-1 text-xs text-white bg-gray-900 rounded shadow-lg whitespace-nowrap"
			style="transform: translateX(-50%); left: 50%; bottom: 100%; margin-bottom: 8px;"
		>
			{content}
			<div class="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
		</div>
	{/if}
</div>
