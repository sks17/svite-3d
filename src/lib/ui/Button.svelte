<script lang="ts">
	import type { SvelteComponent } from 'svelte';
	
	export let variant: 'default' | 'outline' | 'ghost' = 'default';
	export let size: 'sm' | 'md' | 'lg' = 'md';
	export let disabled = false;
	export let className: string = '';
	
	$: variantClasses = {
		default: 'bg-gray-900 text-white hover:bg-gray-800 focus:ring-gray-500',
		outline: 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:ring-gray-500',
		ghost: 'text-gray-700 hover:bg-gray-100 focus:ring-gray-500'
	};
	
	$: sizeClasses = {
		sm: 'px-3 py-1.5 text-sm',
		md: 'px-4 py-2 text-sm',
		lg: 'px-6 py-3 text-base'
	};
</script>

<button
	class="inline-flex items-center justify-center rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none {variantClasses[variant]} {sizeClasses[size]} {className}"
	{disabled}
	on:click
	on:focus
	on:blur
	{...$$restProps}
>
	<slot />
</button>
