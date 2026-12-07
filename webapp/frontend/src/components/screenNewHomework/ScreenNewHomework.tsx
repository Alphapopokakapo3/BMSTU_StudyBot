import React, { useEffect, useState } from 'react';
import { Button, Calendar, InputField, Select, Slider, SubmitButton, WeekSelect } from "../Custom.js";
import { currentWeek, SEMESTER_END } from "../../lib/scheduleUtils.js";

import type { LessonDto } from '../../types/api.js';
import { getLessonsForTwoWeeks } from './newHomeworkUtils.js';
import type { LessonType } from '../../types/general.js';
import { createNewHomework } from '../../lib/api/homework.js';

const lessonTypeButtonMap = new Map<string, string>([["seminar", "Семинар"], ["lecture", "Лекция"], ["lab", "Лаб."]])
const homeworkTypeButtonMap = new Map<string, string>([['regular', 'Текущее'], ['stand', 'Стендовое']])

type ScreenNewHomeworkProps = {
    chSchedule: LessonDto[][],
    znSchedule: LessonDto[][]
}

export function ScreenNewHomework({chSchedule, znSchedule}: ScreenNewHomeworkProps) {

    const [disciplineState, setDisciplineState] = useState<string>("");
    const [lessonTypeState, setLessonTypeState] = useState<LessonType>("seminar");
    const [weekState, setWeekState] = useState<number>(currentWeek())
    const [dateState, setDateState] = useState<string>(new Date().toISOString().slice(0, 10));
    const [homeworkTypeState, setHomeworkTypeState] = useState<string>("regular")
    const [homeworkTextState, setHomeworkTextState] = useState<string>("");
    
    const [disciplineVariants, setDisciplineVariants] = useState<string[]>(["Hello", "hello2"]);
    const [lessonTypeVariants, setLessonTypeVariants] = useState<Map<string, string>>(homeworkTypeButtonMap);

    // const weeksList = [currentWeek() - 1, currentWeek(), currentWeek()+1];
    const curWeek = currentWeek();
    const endWeek = currentWeek(SEMESTER_END);
    const weeksList = Array.from({ length: endWeek - curWeek + 1 }, (_, i) => curWeek + i);

    useEffect(() => {
        const disciplineList = new Set<string>();

        for (const day of chSchedule) {
            for (const lesson of day) {
                disciplineList.add(lesson.discipline.fullName);
            }
        }

        for (const day of znSchedule) {
            for (const lesson of day) {
                disciplineList.add(lesson.discipline.fullName);
            }
        }
        
        setDisciplineVariants(Array.from(disciplineList));
    }, [chSchedule, znSchedule]);

    const [allValidated, setAllValidated] = useState<boolean>(false);

    const validateAll = () => {
        const vDiscipline = true;
        const vLessonType = true;
        const vWeek = true;
        const vDate = true;
        const vHomeworkType = true;
        const vText = homeworkTextState.length !== 0;
        
        
        setAllValidated(vDiscipline && vLessonType && vWeek && vDate && vHomeworkType && vText);
    }

    useEffect(() => {
        validateAll()
    }, [disciplineState, lessonTypeState, weekState, homeworkTypeState, homeworkTextState])

    const handleNearClick = () => {
        if (disciplineVariants.includes(disciplineState)) {
            const nextDate = getLessonsForTwoWeeks(
                chSchedule,
                znSchedule,
                disciplineState,
                lessonTypeState
            );
            console.log(nextDate);
            if (nextDate !== undefined) {
                setDateState(nextDate.slice(0,10));
                setWeekState(currentWeek(new Date(nextDate)));
            }
        }   
    }

    const handleDateInput = (value: string) => {
        setDateState(value);
        setWeekState(currentWeek(new Date(value)))
    }

    const clearAllFields = () => {
        setDisciplineState("");
        setLessonTypeState("seminar");
        setWeekState(currentWeek());
        setDateState(new Date().toISOString().slice(0, 10));
        setHomeworkTypeState("regular");
        setHomeworkTextState("");

        console.log("clear");
    }

    const handleSubmitClick = () => {
        validateAll();
        const due_at = new Date(new Date(dateState).setHours(23, 59, 59))
        createNewHomework({
            subject: disciplineState,
            description: homeworkTextState,
            due_at: due_at.getTime()/1000,
            lesson_type: lessonTypeState,
            kind: homeworkTypeState,
            due_week: weekState
        }).then((flag) => {
            if (flag) {
                clearAllFields();
            }
        });
    }

    return (
        <div className="screen-new-homework">
            <span className="new-homework-title">Добавление Д/З</span>
            <div className="new-homework-form">
                <div className="new-homework-form-item">
                    <span className="new-homework-form-item-title">Дисциплина</span>
                    <Select variants={disciplineVariants} state={disciplineState} setState={setDisciplineState}/>
                </div>
                <div className="new-homework-form-item">
                    <span className="new-homework-form-item-title">Тип занятия</span>
                    <Slider buttonList={lessonTypeButtonMap} state={lessonTypeState} setState={setLessonTypeState} />
                </div>
                <div className="new-homework-form-item new-homework-date-row">
                    <div className="new-homework-week-item">
                        <span className="new-homework-form-item-title">Неделя</span>
                        <WeekSelect weeksList={weeksList} state={weekState} setState={setWeekState}/>
                    </div>
                    <div className="new-homework-date-item">
                        <span className="new-homework-date-title">Дата</span>
                        <Calendar state={dateState} onInputHandle={handleDateInput}/>
                    </div>
                    <Button aClass="near-lesson-button" text="Ближайшее занятие" onClick={handleNearClick}/>
                </div>
                <div className="new-homework-form-item">
                    <span className="new-homework-form-item-title">Тип домашнего задания</span>
                    <Slider buttonList={homeworkTypeButtonMap} state={homeworkTypeState} setState={setHomeworkTypeState}/>
                </div>
                <div className="new-homework-form-item">
                    <span className="new-homework-form-item-title">Текст домашнего задания</span>
                    <InputField state={homeworkTextState} setState={setHomeworkTextState}/>
                </div>
                <SubmitButton text="Опубликовать" isActive={allValidated} onClick={handleSubmitClick}/>
            </div>
        </div>
    );
}