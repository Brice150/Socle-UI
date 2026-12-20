import type { Meta, StoryObj } from '@storybook/angular';
import { SliderComponent } from './slider.component';

const meta: Meta<SliderComponent> = {
  title: 'Saisie/Curseur',
  component: SliderComponent,
  args: {
    label: 'Objectif de sommeil',
    min: 5,
    max: 10,
    step: 0.5,
    unit: 'h',
    showValue: true,
    minLabel: 'Court',
    maxLabel: 'Long',
    value: 7.5,
  },
};

export default meta;
export const Simple: StoryObj<SliderComponent> = {};
