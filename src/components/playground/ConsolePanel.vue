<script>
import { ref, h } from 'vue'
import { useI18n } from 'vue-i18n'

// 递归渲染快照节点，支持对象折叠展开
const NodeView = {
  name: 'NodeView',
  props: { node: { type: Object, required: true } },
  setup(props) {
    const open = ref(false)
    const toggle = () => (open.value = !open.value)

    const levelColor = {
      string: 'var(--color-accent)',
      number: '#2e7d32',
      boolean: '#7b1fa2',
      bigint: '#2e7d32',
      function: '#1565c0',
      symbol: '#00838f',
    }

    return () => {
      const n = props.node
      if (!n) return h('span', {}, '')

      const hasChildren = Array.isArray(n.children) && n.children.length > 0
      const collapsible =
        (n.kind === 'object' || n.kind === 'array' || n.kind === 'error') && hasChildren

      const color = levelColor[n.kind] || 'inherit'

      // 标量：字符串、数字、布尔等直接显示
      if (!collapsible) {
        if (n.kind === 'undefined' || n.kind === 'null') {
          return h('span', { class: 'console__kw' }, n.preview)
        }
        return h('span', { style: { color } }, n.preview)
      }

      // 可展开对象 / 数组 / Error
      const children = open.value
        ? n.children.map((child) =>
            h('div', { class: 'console__child' }, [
              h('span', { class: 'console__key' }, `${child.key}: `),
              h(NodeView, { node: child.node }),
            ]),
          )
        : []

      return h('span', { class: 'console__obj' }, [
        h('span', { class: 'console__arrow', onClick: toggle }, `${open.value ? '▾' : '▸'} `),
        h('span', { style: { color } }, n.preview),
        h('div', { class: 'console__children' }, children),
      ])
    }
  },
}

export default {
  components: { NodeView },
  props: {
    outputs: { type: Array, required: true },
  },
  setup() {
    const { t } = useI18n()
    return { t }
  },
}
</script>

<template>
  <div class="console">
    <div v-if="outputs.length === 0" class="console__empty">
      {{ t('console.empty') }}
    </div>
    <div
      v-for="(item, i) in outputs"
      :key="i"
      class="console__line"
      :class="`console__line--${item.level}`"
    >
      <template v-for="(arg, j) in item.args" :key="j">
        <NodeView :node="arg" />
        <span v-if="j < item.args.length - 1" class="console__sep">&nbsp;</span>
      </template>
    </div>
  </div>
</template>

<style scoped>
.console {
  font-family: ui-monospace, 'Cascadia Code', 'SF Mono', Consolas, monospace;
  font-size: 13px;
  line-height: 1.6;
  padding: 0.75rem;
  overflow: auto;
}

.console__empty {
  color: var(--color-text-secondary);
}

.console__line {
  padding: 0.15rem 0;
  border-bottom: 1px solid var(--color-border);
  white-space: pre-wrap;
  word-break: break-word;
}

.console__line--error {
  color: #d9534f;
}

.console__line--warn {
  color: #e0a800;
}

.console__line--info {
  color: var(--color-text-secondary);
}

.console__arrow {
  cursor: pointer;
  user-select: none;
  color: var(--color-text-secondary);
}

.console__children {
  padding-left: 1.25rem;
}

.console__key {
  color: #9c27b0;
}

.console__kw {
  color: #9e9e9e;
  font-style: italic;
}
</style>
