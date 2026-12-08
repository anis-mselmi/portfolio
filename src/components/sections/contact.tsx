'use client';
import React from 'react';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import ContactForm from '../ContactForm';
import { config } from '@/data/config';
import { SectionHeader } from './section-header';
import SectionWrapper from '../ui/section-wrapper';

const ContactSection = () => {
	return (
		<SectionWrapper id="contact" className="min-h-screen max-w-7xl mx-auto ">
			<SectionHeader
				id="contact"
				className="relative mb-60 md:mb-14"
				title={
					<>
						LET&apos;S WORK <br />
						TOGETHER
					</>
				}
			/>
			<div className="grid grid-cols-1 md:grid-cols-2 z-[9999] mx-4">
				<Card className="min-w-7xl bg-white dark:bg-black md:bg-white/70 md:dark:bg-black/70 backdrop-blur-sm rounded-xl mt-4 md:mt-20">
					<CardHeader className="p-4 md:p-6">
						<CardTitle className="text-2xl md:text-4xl">Contact Form</CardTitle>
						<CardDescription className="max-md:text-xs">
							Please contact me directly at{' '}
							<a
								target="_blank"
								href={`mailto:${config.email}`}
								className="text-foreground underline cursor-can-hover rounded-lg"
							>
								{config.email}
							</a>{' '}
							or drop your info here.
						</CardDescription>
					</CardHeader>
					<CardContent className="p-4 pt-0 md:p-6 md:pt-0">
						<ContactForm />
					</CardContent>
				</Card>
			</div>
		</SectionWrapper>
	);
};
export default ContactSection;
