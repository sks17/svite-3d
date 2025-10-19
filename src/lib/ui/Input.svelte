<script lang="ts">
	export let type: string = 'text';
	export let placeholder: string = '';
	export let disabled = false;
	export let className: string = '';
	export let value: string = '';
</script>

<input
	{type}
	{placeholder}
	{disabled}
	class="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50 {className}"
	bind:value
	on:input
	on:focus
	on:blur
	on:keydown
	{...$$restProps}
/>
