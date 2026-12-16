import React, { Component } from 'react'
import { createPortal } from 'react-dom'


export default class QuickPick extends Component {
  constructor(props) {
    super(props);
    this.state = {
      value: props.value
    }
    this.keyDown = (e) => {
      if (e.key === 'Escape') {
        this.close();
      }
    }
  }

  componentDidMount() {
    document.addEventListener('keydown', this.keyDown);
  }

  componentWillUnmount() {
    document.removeEventListener('keydown', this.keyDown);
    this.cancelMouseDown();
  }

  close() {
    let { close } = this.props
    this.cancelMouseDown();
    close();
  }

  setValue(value) {
    this.setState({ value: value });
    this.cancelApply();
    if (value !== this.appliedValue) {
      this.applyValueTimer = setTimeout(() => {
        this.apply(value);
      }, 500);
    }
  }

  cancelApply() {
    if (this.applyValueTimer) {
      clearTimeout(this.applyValueTimer);
      this.applyValueTimer = undefined;
    }
  }

  apply(value) {
    let { apply } = this.props
    this.cancelMouseDown();
    this.cancelApply();
    apply(value);
    this.setState({ appliedValue: value });
  }

  step(up) {
    let { increment } = this.props
    this.setValue(increment(this.state.value, up));
  }

  // Holding a button repeats, slowly at first and then faster.
  mouseDown(up) {
    let count = 0;
    let timeoutFunction = () => {
      this.cancelMouseDown();
      this.step(up);
      count++;
      var delay = 300;
      if (count > 14) {
        delay = 25;
      } else if (count > 7) {
        delay = 100;
      } else if (count > 3) {
        delay = 200;
      }
      this.mouseDownTimeout = setTimeout(timeoutFunction, delay);
    };
    timeoutFunction();
  }
  cancelMouseDown() {
    if (this.mouseDownTimeout) {
      clearTimeout(this.mouseDownTimeout);
      this.mouseDownTimeout = undefined;
    }
  }

  stepButton(up, label) {
    return (
      <button type="button" className="picker__step" aria-label={label}
        onPointerDown={(e) => { if (e.button === 0) this.mouseDown(up) }}
        onPointerUp={() => this.cancelMouseDown()}
        onPointerLeave={() => this.cancelMouseDown()}
        onPointerCancel={() => this.cancelMouseDown()}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (!e.repeat) this.step(up);
          }
        }}>
        {up ? "+" : "−"}
      </button>
    )
  }

  render() {
    let { title, quickPickValues, formatValue, children } = this.props
    let { value } = this.state
    return createPortal(
      <div className="picker" onClick={(e) => { if (e.target === e.currentTarget) this.close() }}>
        <div className="picker__panel" role="dialog" aria-modal="true" aria-label={title}>
          {title && (<h2 className="picker__title">{title}</h2>)}
          <div className="picker__stepper">
            {this.stepButton(false, "Decrease")}
            <div className="picker__value numeral" aria-live="polite">{formatValue(value)}</div>
            {this.stepButton(true, "Increase")}
          </div>
          <div className="picker__presets">
            {quickPickValues && quickPickValues.map(quickPick => (
              <button type="button" className="picker__preset" key={quickPick.value}
                aria-pressed={quickPick.value === value}
                onClick={() => { this.setValue(quickPick.value) }}>{quickPick.text}</button>))}
          </div>
          {children}
          <button type="button" className="btn btn--primary picker__done" autoFocus onClick={() => this.close()}>Done</button>
        </div>
      </div>,
      document.body
    )
  }
}
