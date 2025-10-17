import React from 'react';
import { Text as PaperText } from 'react-native-paper';

type Props = React.ComponentProps<typeof PaperText>;
export const Text: React.FC<Props> = (props) => <PaperText {...props} />;

