Component({
  properties: {
    dish: { type: Object, value: {} },
    selected: { type: Boolean, value: false },
    disabled: { type: Boolean, value: false }
  },
  methods: {
    onTap() {
      if (!this.data.disabled) {
        this.triggerEvent('toggle', { dish: this.data.dish })
      }
    }
  }
})
