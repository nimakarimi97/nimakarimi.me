<script setup>
import { ArcElement, Chart as ChartJS, Title, Tooltip } from 'chart.js'
import { computed } from 'vue'
import { Pie } from 'vue-chartjs'

const props = defineProps({
  items: Array,
})

ChartJS.register(Title, Tooltip, ArcElement)

const CHART_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  animation: {
    duration: 1400,
    easing: 'easeOutQuart',
  },
  plugins: {
    tooltip: {
      callbacks: {
        label: (tooltipItem) => {
          return ` ${Math.round(tooltipItem.parsed)}% `
        },
      },
    },
  },
}

const chartData = computed(() => {
  const chartData = {
    labels: [],
    datasets: [
      { data: [], backgroundColor: [] },
    ],
  }

  const totalPercentage = props.items.reduce((total, item) => {
    const title = item.locales.title
    const value = item.value

    chartData.labels.push(title)
    return total + value
  }, 0)

  const dataset = chartData.datasets[0]

  props.items.forEach((item) => {
    const value = item.value
    const percentage = Math.round((value * 100) / totalPercentage)

    dataset.data.push(percentage)
    dataset.backgroundColor.push(item.customColor)
  })

  return chartData
})
</script>

<template>
  <Pie class="chart" :data="chartData" :options="CHART_OPTIONS" />
</template>
