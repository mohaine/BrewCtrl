import React, { Component } from 'react'

// A name that is edited in place.
export default class ContentEditable extends Component {
  constructor(props) {
    super(props);
    this.state = {
      html: props.html
    }
  }


  render() {
    let text = this.state.html
    let { placeholder, label, fitContent } = this.props
    if (placeholder === undefined) {
      placeholder = "Enter a name"
    }

    return <input className="name-input" type="text"
      aria-label={label || placeholder}
      size={fitContent ? Math.max(4, (text || placeholder).length + 1) : undefined}
      onInput={(e) => this.emitChange(e)}
      onBlur={(e) => this.emitChange(e)}
      onChange={(e) => { }}
      value={text || ""} placeholder={placeholder}
    />;
  }

  emitChange(e) {
    var html = e.target.value;
    if (this.props.onChange && html !== this.state.html) {
      this.props.onChange({
        target: {
          value: html
        }
      });
    }
    this.setState({ html })
  }
}
