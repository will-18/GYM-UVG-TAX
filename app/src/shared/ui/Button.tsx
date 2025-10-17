import React from 'react';
import { Button as PaperButton } from 'react-native-paper';

type Props = React.ComponentProps<typeof PaperButton>;
export const Button: React.FC<Props> = (props) => <PaperButton mode="contained" {...props} />;

